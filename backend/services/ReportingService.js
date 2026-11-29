import { Invoice, Customer, ChartOfAccount, Transaction, sequelize } from '../models/index.js';
import { Op } from 'sequelize';

class ReportingService {
  // Get Profit & Loss Report
  async getProfitLossReport(userId, startDate, endDate) {
    // Get all income and expense accounts with their transactions
    const accounts = await ChartOfAccount.findAll({
      where: {
        user_id: userId,
        is_active: true,
        account_type: {
          [Op.in]: ['Income', 'Expense', 'Cost of Goods Sold']
        }
      },
      include: [{
        model: TransactionEntry,
        include: [{
          model: Transaction,
          where: {
            transaction_date: {
              [Op.between]: [startDate, endDate]
            }
          },
          attributes: []
        }],
        attributes: [
          [sequelize.fn('SUM', sequelize.col('debit_amount')), 'total_debits'],
          [sequelize.fn('SUM', sequelize.col('credit_amount')), 'total_credits']
        ]
      }],
      group: ['ChartOfAccount.id'],
      order: [['account_type', 'ASC'], ['account_number', 'ASC']]
    });

    // Calculate totals
    const totals = accounts.reduce((acc, account) => {
      const totalDebits = parseFloat(account.TransactionEntries[0]?.dataValues.total_debits || 0);
      const totalCredits = parseFloat(account.TransactionEntries[0]?.dataValues.total_credits || 0);
      
      let amount = 0;
      if (account.account_type === 'Income') {
        amount = totalCredits - totalDebits; // Income is normally credit balance
      } else {
        amount = totalDebits - totalCredits; // Expenses are normally debit balance
      }

      if (!acc[account.account_type]) {
        acc[account.account_type] = 0;
      }
      acc[account.account_type] += amount;

      return acc;
    }, {});

    // Calculate net income
    const totalIncome = totals.Income || 0;
    const totalCOGS = totals['Cost of Goods Sold'] || 0;
    const totalExpenses = totals.Expense || 0;
    const grossProfit = totalIncome - totalCOGS;
    const netIncome = grossProfit - totalExpenses;

    return {
      period: { startDate, endDate },
      accounts,
      totals: {
        totalIncome,
        totalCOGS,
        grossProfit,
        totalExpenses,
        netIncome
      }
    };
  }

  // Get Balance Sheet
  async getBalanceSheet(userId, asOfDate) {
    const accounts = await ChartOfAccount.findAll({
      where: {
        user_id: userId,
        is_active: true
      },
      order: [['account_type', 'ASC'], ['account_number', 'ASC']]
    });

    const balances = accounts.reduce((acc, account) => {
      const balance = parseFloat(account.balance);
      
      if (!acc[account.account_type]) {
        acc[account.account_type] = 0;
      }
      acc[account.account_type] += balance;

      return acc;
    }, {});

    const totalAssets = balances.Asset || 0;
    const totalLiabilities = balances.Liability || 0;
    const totalEquity = balances.Equity || 0;
    const netWorth = totalAssets - totalLiabilities;

    return {
      asOfDate,
      accounts,
      totals: {
        totalAssets,
        totalLiabilities,
        totalEquity,
        netWorth
      },
      isBalanced: Math.abs(totalAssets - (totalLiabilities + totalEquity)) < 0.01
    };
  }

  // Get Accounts Receivable Aging Report
  async getAccountsReceivableAging(userId) {
    const agingInvoices = await Invoice.findAll({
      where: {
        user_id: userId,
        status: {
          [Op.in]: ['sent', 'partial', 'overdue']
        },
        balance_due: {
          [Op.gt]: 0
        }
      },
      include: [{
        model: Customer,
        attributes: ['id', 'customer_name', 'email', 'phone']
      }],
      order: [['due_date', 'ASC']]
    });

    // Categorize by aging buckets
    const now = new Date();
    const agingBuckets = {
      current: 0,
      '1-30': 0,
      '31-60': 0,
      '61-90': 0,
      '90+': 0
    };

    const detailedAging = agingInvoices.map(invoice => {
      const dueDate = new Date(invoice.due_date);
      const daysOverdue = Math.max(0, Math.floor((now - dueDate) / (1000 * 60 * 60 * 24)));
      
      let agingCategory = 'current';
      if (daysOverdue > 90) agingCategory = '90+';
      else if (daysOverdue > 60) agingCategory = '61-90';
      else if (daysOverdue > 30) agingCategory = '31-60';
      else if (daysOverdue > 0) agingCategory = '1-30';

      agingBuckets[agingCategory] += parseFloat(invoice.balance_due);

      return {
        ...invoice.toJSON(),
        days_overdue: daysOverdue,
        aging_category: agingCategory
      };
    });

    return {
      summary: agingBuckets,
      total_outstanding: Object.values(agingBuckets).reduce((sum, amount) => sum + amount, 0),
      invoices: detailedAging
    };
  }

  // Get sales by customer report
  async getSalesByCustomerReport(userId, startDate, endDate) {
    const salesData = await Invoice.findAll({
      where: {
        user_id: userId,
        invoice_date: {
          [Op.between]: [startDate, endDate]
        },
        status: {
          [Op.not]: 'draft'
        }
      },
      include: [{
        model: Customer,
        attributes: ['id', 'customer_name']
      }],
      attributes: [
        'customer_id',
        [sequelize.fn('COUNT', sequelize.col('Invoice.id')), 'invoice_count'],
        [sequelize.fn('SUM', sequelize.col('total_amount')), 'total_sales'],
        [sequelize.fn('SUM', sequelize.col('balance_due')), 'total_outstanding']
      ],
      group: ['customer_id', 'Customer.id'],
      order: [[sequelize.literal('total_sales'), 'DESC']]
    });

    return salesData;
  }
}

export default new ReportingService();
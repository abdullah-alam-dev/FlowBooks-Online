import { Invoice, Customer, ChartOfAccount, Transaction, TransactionEntry, sequelize } from '../models/index.js';
import { Op } from 'sequelize';

// Account-type vocabulary is canonical in the ChartOfAccount model ENUM
// (SCREAMING_SNAKE_CASE: 'INCOME', 'EXPENSE', 'COST_OF_GOODS_SOLD', ...).
// That is the vocabulary account creation writes (model ENUM +
// ChartOfAccount.getAccountTypes()), the frontend sends (ChartOfAccountDrawer
// option values), and the Aria tools query (services/aria/erpTools.js
// ACCOUNT_GROUPS). Reporting must use the same values and groupings, or its
// queries match nothing against real data.
const ASSET_TYPES = ['BANK', 'ACCOUNTS_RECEIVABLE', 'OTHER_CURRENT_ASSETS', 'FIXED_ASSETS'];
const LIABILITY_TYPES = ['ACCOUNTS_PAYABLE', 'CREDIT_CARD', 'OTHER_CURRENT_LIABILITIES', 'LONG_TERM_LIABILITIES'];
const EQUITY_TYPES = ['EQUITY'];
const INCOME_TYPES = ['INCOME', 'OTHER_INCOME'];
const EXPENSE_TYPES = ['COST_OF_GOODS_SOLD', 'EXPENSE', 'OTHER_EXPENSE'];
// Types whose natural balance is a credit (amount = credits - debits);
// every other P&L type is debit-natured (amount = debits - credits).
const CREDIT_NATURE_TYPES = new Set(INCOME_TYPES);

class ReportingService {
  // Get Profit & Loss Report
  async getProfitLossReport(userId, startDate, endDate) {
    // Get all income and expense accounts with their transactions
    const accounts = await ChartOfAccount.findAll({
      where: {
        user_id: userId,
        is_active: true,
        account_type: {
          [Op.in]: [...INCOME_TYPES, ...EXPENSE_TYPES]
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
      if (CREDIT_NATURE_TYPES.has(account.account_type)) {
        amount = totalCredits - totalDebits; // Income is normally credit balance
      } else {
        amount = totalDebits - totalCredits; // Expenses/COGS are normally debit balance
      }

      if (!acc[account.account_type]) {
        acc[account.account_type] = 0;
      }
      acc[account.account_type] += amount;

      return acc;
    }, {});

    // Calculate net income. Semantics mirror the Aria P&L
    // (services/aria/erpTools.js): gross profit is operating income minus
    // COGS; other income/expense flow into net income below that line.
    const totalIncome = totals.INCOME || 0;
    const totalCOGS = totals.COST_OF_GOODS_SOLD || 0;
    const totalExpenses = totals.EXPENSE || 0;
    const totalOtherIncome = totals.OTHER_INCOME || 0;
    const totalOtherExpenses = totals.OTHER_EXPENSE || 0;
    const grossProfit = totalIncome - totalCOGS;
    const netIncome = grossProfit - totalExpenses + totalOtherIncome - totalOtherExpenses;

    return {
      period: { startDate, endDate },
      accounts,
      totals: {
        totalIncome,
        totalCOGS,
        grossProfit,
        totalExpenses,
        totalOtherIncome,
        totalOtherExpenses,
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

    // Aggregate the canonical ENUM types into balance-sheet groups
    // (same grouping as services/aria/erpTools.js ACCOUNT_GROUPS).
    const balances = accounts.reduce((acc, account) => {
      const balance = parseFloat(account.balance);

      if (!acc[account.account_type]) {
        acc[account.account_type] = 0;
      }
      acc[account.account_type] += balance;

      return acc;
    }, {});

    const sumTypes = (types) => types.reduce((sum, type) => sum + (balances[type] || 0), 0);
    const totalAssets = sumTypes(ASSET_TYPES);
    const totalLiabilities = sumTypes(LIABILITY_TYPES);
    const totalEquity = sumTypes(EQUITY_TYPES);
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
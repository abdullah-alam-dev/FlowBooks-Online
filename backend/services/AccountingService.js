import { Transaction, TransactionEntry, ChartOfAccount, sequelize } from '../models/index.js';

class AccountingService {
  // Create a transaction with double-entry accounting
  async createTransaction(transactionData, entries) {
    const transaction = await sequelize.transaction();

    try {
      // Validate double-entry principle
      if (!Transaction.validateDoubleEntry(entries)) {
        throw new Error('Debits and credits must be equal for double-entry accounting');
      }

      // Create the main transaction
      const newTransaction = await Transaction.create(transactionData, { transaction });

      // Create transaction entries
      const entryPromises = entries.map(entry => 
        TransactionEntry.create({
          ...entry,
          transaction_id: newTransaction.id
        }, { transaction })
      );

      await Promise.all(entryPromises);

      // Update account balances
      await this.updateAccountBalances(entries, transaction);

      await transaction.commit();
      return newTransaction;

    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  // Update account balances based on transaction entries
  async updateAccountBalances(entries, dbTransaction) {
    for (const entry of entries) {
      const account = await ChartOfAccount.findByPk(entry.account_id);
      
      if (account) {
        const newBalance = parseFloat(account.balance) + 
                         parseFloat(entry.debit_amount) - 
                         parseFloat(entry.credit_amount);
        
        await account.update({ balance: newBalance }, { transaction: dbTransaction });
      }
    }
  }

  // Create an invoice transaction
  async createInvoiceTransaction(userId, invoice, lineItems) {
    const totalAmount = parseFloat(invoice.total_amount);

    const transactionData = {
      user_id: userId,
      transaction_date: invoice.invoice_date,
      transaction_type: 'invoice',
      reference_number: invoice.invoice_number,
      description: `Invoice ${invoice.invoice_number}`,
      total_amount: totalAmount
    };

    const entries = [
      // Debit Accounts Receivable
      {
        account_id: await this.getAccountIdByType(userId, 'Accounts Receivable'),
        debit_amount: totalAmount,
        credit_amount: 0,
        description: `Invoice ${invoice.invoice_number}`
      }
    ];

    // Credit revenue accounts for each line item
    for (const item of lineItems) {
      entries.push({
        account_id: item.account_id,
        debit_amount: 0,
        credit_amount: item.line_total,
        description: item.description
      });
    }

    return await this.createTransaction(transactionData, entries);
  }

  // Create a payment transaction
  async createPaymentTransaction(userId, invoice, paymentData) {
    const paymentAmount = parseFloat(paymentData.amount);

    const transactionData = {
      user_id: userId,
      transaction_date: paymentData.payment_date || new Date(),
      transaction_type: 'payment',
      reference_number: `PAY-${invoice.invoice_number}`,
      description: `Payment for invoice ${invoice.invoice_number}`,
      total_amount: paymentAmount
    };

    const entries = [
      // Debit Bank/Cash account
      {
        account_id: paymentData.account_id,
        debit_amount: paymentAmount,
        credit_amount: 0,
        description: `Payment for invoice ${invoice.invoice_number}`
      },
      // Credit Accounts Receivable
      {
        account_id: await this.getAccountIdByType(userId, 'Accounts Receivable'),
        debit_amount: 0,
        credit_amount: paymentAmount,
        description: `Payment for invoice ${invoice.invoice_number}`
      }
    ];

    return await this.createTransaction(transactionData, entries);
  }

  // Get account ID by type for a user
  async getAccountIdByType(userId, accountType) {
    const account = await ChartOfAccount.findOne({
      where: { 
        user_id: userId, 
        account_name: accountType,
        is_active: true 
      }
    });

    if (!account) {
      throw new Error(`Account not found: ${accountType}`);
    }

    return account.id;
  }

  // Get trial balance
  async getTrialBalance(userId, asOfDate = new Date()) {
    const trialBalance = await ChartOfAccount.findAll({
      where: { 
        user_id: userId,
        is_active: true 
      },
      attributes: [
        'id',
        'account_number',
        'account_name',
        'account_type',
        'balance'
      ],
      order: [['account_number', 'ASC']]
    });

    const totals = trialBalance.reduce((acc, account) => {
      const balance = parseFloat(account.balance);
      if (balance > 0) {
        acc.debits += balance;
      } else if (balance < 0) {
        acc.credits += Math.abs(balance);
      }
      return acc;
    }, { debits: 0, credits: 0 });

    return {
      accounts: trialBalance,
      totals,
      isBalanced: Math.abs(totals.debits - totals.credits) < 0.01
    };
  }
}

export default new AccountingService();
import { ChartOfAccount, sequelize } from '../models/index.js';
import { DEBIT_NATURE_TYPES } from './AccountingService.js';

// The running balance is maintained by the ledger (debit-positive: debits add,
// credits subtract), so it is never taken from the client. It starts at the
// opening balance, which the user enters on the account's normal side.
const debitSideOpening = (accountType, openingBalance) => {
  const opening = parseFloat(openingBalance || 0);
  return DEBIT_NATURE_TYPES.has(accountType) ? opening : -opening;
};

class ChartOfAccountsService {
  // Get all accounts for user
  async getUserAccounts(userId, includeInactive = false) {
    const whereClause = { user_id: userId };
    if (!includeInactive) {
      whereClause.is_active = true;
    }

    const accounts = await ChartOfAccount.findAll({
      where: whereClause,
      order: [['account_number', 'ASC']]
    });

    return this.buildAccountHierarchy(accounts);
  }

  // Build tree structure for accounts
  buildAccountHierarchy(accounts, parentId = null) {
    return accounts
      .filter(account => account.parent_account_id === parentId)
      .map(account => ({
        ...account.toJSON(),
        children: this.buildAccountHierarchy(accounts, account.id)
      }));
  }

  // Create new account
  async createAccount(accountData) {
    const { id: _id, balance: _balance, ...data } = accountData;
    accountData = data;
    const { user_id, account_number } = accountData;
    
    // Check if account number already exists for this user
    const existingAccount = await ChartOfAccount.findOne({
      where: { user_id, account_number }
    });

    if (existingAccount) {
      throw new Error('Account number already exists for this user');
    }

    await this.assertParentAccount(accountData.parent_account_id, user_id);

    return await ChartOfAccount.create({
      ...accountData,
      balance: debitSideOpening(accountData.account_type, accountData.opening_balance)
    });
  }

  // A parent account must belong to the same company
  async assertParentAccount(parentAccountId, userId, accountId = null) {
    if (parentAccountId === undefined || parentAccountId === null) return;
    if (accountId !== null && Number(parentAccountId) === Number(accountId)) {
      throw new Error('An account cannot be its own parent');
    }
    const parent = await ChartOfAccount.findOne({ where: { id: parentAccountId, user_id: userId } });
    if (!parent) {
      throw new Error('Parent account not found');
    }
  }

  // Update account
  async updateAccount(accountId, userId, updateData) {
    const account = await ChartOfAccount.findOne({
      where: { id: accountId, user_id: userId }
    });

    if (!account) {
      throw new Error('Account not found');
    }

    const { id: _id, user_id: _userId, balance: _balance, ...changes } = updateData;
    await this.assertParentAccount(changes.parent_account_id, userId, account.id);

    // Keep the running balance consistent when the type or opening balance changes
    const accountType = changes.account_type ?? account.account_type;
    const openingBalance = changes.opening_balance ?? account.opening_balance;
    changes.balance = parseFloat(account.balance)
      - debitSideOpening(account.account_type, account.opening_balance)
      + debitSideOpening(accountType, openingBalance);

    return await account.update(changes);
  }

  // Get account types summary
  async getAccountTypesSummary(userId) {
    const summary = await ChartOfAccount.findAll({
      where: { user_id: userId, is_active: true },
      attributes: [
        'account_type',
        [sequelize.fn('SUM', sequelize.col('balance')), 'total_balance']
      ],
      group: ['account_type']
    });

    return summary;
  }

  // Get account by ID with user validation
  async getAccountById(accountId, userId) {
    const account = await ChartOfAccount.findOne({
      where: { id: accountId, user_id: userId }
    });

    if (!account) {
      throw new Error('Account not found');
    }

    return account;
  }

  // Delete account (soft delete by setting inactive)
  async deleteAccount(accountId, userId) {
    const account = await this.getAccountById(accountId, userId);
    
    // Check if account has transactions or child accounts
    const canDelete = await account.canDelete();
    if (!canDelete) {
      throw new Error('Cannot delete account with transactions or child accounts');
    }

    return await account.update({ is_active: false });
  }
}

export default new ChartOfAccountsService();
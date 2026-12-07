// Regression tests for the account-type vocabulary fix (Phase 4).
//
// Canonical vocabulary is the ChartOfAccount ENUM (SCREAMING_SNAKE_CASE):
// it is what the model allows, what account creation writes, what the
// frontend sends as option values, and what the Aria tools query.
// ReportingService previously queried 'Income'/'Expense'/'Asset'/...,
// which matches nothing against real Postgres data. These tests pin the
// service to the canonical values and groupings.
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { Op } from 'sequelize';
import {
  ChartOfAccount,
  ReportingService,
  AccountingService,
  stub,
  closeDb
} from './helpers.js';

after(closeDb);

// Balance-sheet fixtures below give each account an opening balance (entered
// on the account's normal side) and no posted ledger movement.
let restoreLedger;
before(() => {
  restoreLedger = stub(AccountingService, 'getLedgerNetByAccount', async () => new Map());
});
after(() => restoreLedger());

const CANONICAL_TYPES = ChartOfAccount.getAccountTypes();
const LEGACY_TYPES = ['Income', 'Expense', 'Cost of Goods Sold', 'Asset', 'Liability', 'Equity'];

describe('ReportingService vocabulary (canonical ENUM values)', () => {
  it('P&L query filters on canonical P&L types only', async () => {
    let captured;
    const restore = stub(ChartOfAccount, 'findAll', async (options) => {
      captured = options;
      return [];
    });
    try {
      await ReportingService.getProfitLossReport(1, '2026-11-01', '2026-11-30');
      const queried = captured.where.account_type[Op.in];
      assert.deepEqual(queried, [
        'INCOME',
        'OTHER_INCOME',
        'COST_OF_GOODS_SOLD',
        'EXPENSE',
        'OTHER_EXPENSE'
      ]);
      for (const type of queried) {
        assert.ok(CANONICAL_TYPES.includes(type), `${type} must be a valid ENUM value`);
        assert.ok(!LEGACY_TYPES.includes(type), `${type} is a legacy non-canonical value`);
      }
    } finally {
      restore();
    }
  });

  it('P&L computes on canonical types, incl. OTHER_INCOME / OTHER_EXPENSE below gross profit', async () => {
    const account = (account_type, total_debits, total_credits) => ({
      account_type,
      TransactionEntries: [{ debit_amount: total_debits, credit_amount: total_credits }]
    });
    const restore = stub(ChartOfAccount, 'findAll', async () => [
      account('INCOME', '100', '5100'), // 5000 (credit nature)
      account('COST_OF_GOODS_SOLD', '2000', '0'), // 2000 (debit nature)
      account('EXPENSE', '1200', '200'), // 1000 (debit nature)
      account('OTHER_INCOME', '0', '300'), // 300 (credit nature)
      account('OTHER_EXPENSE', '100', '0') // 100 (debit nature)
    ]);
    try {
      const report = await ReportingService.getProfitLossReport(1, '2026-11-01', '2026-11-30');
      assert.equal(report.totals.totalIncome, 5000);
      assert.equal(report.totals.totalCOGS, 2000);
      assert.equal(report.totals.grossProfit, 3000); // 5000 - 2000
      assert.equal(report.totals.totalExpenses, 1000);
      assert.equal(report.totals.totalOtherIncome, 300);
      assert.equal(report.totals.totalOtherExpenses, 100);
      assert.equal(report.totals.netIncome, 2200); // 3000 - 1000 + 300 - 100
    } finally {
      restore();
    }
  });

  it('balance sheet groups every canonical asset/liability type and ignores P&L types', async () => {
    const restore = stub(ChartOfAccount, 'findAll', async () => [
      { account_type: 'BANK', opening_balance: '1000.00' },
      { account_type: 'ACCOUNTS_RECEIVABLE', opening_balance: '200.00' },
      { account_type: 'OTHER_CURRENT_ASSETS', opening_balance: '0.00' },
      { account_type: 'FIXED_ASSETS', opening_balance: '300.00' },
      { account_type: 'ACCOUNTS_PAYABLE', opening_balance: '250.00' },
      { account_type: 'CREDIT_CARD', opening_balance: '50.00' },
      { account_type: 'OTHER_CURRENT_LIABILITIES', opening_balance: '0.00' },
      { account_type: 'LONG_TERM_LIABILITIES', opening_balance: '100.00' },
      { account_type: 'EQUITY', opening_balance: '1100.00' },
      { account_type: 'INCOME', opening_balance: '9999.00' } // P&L type: not an asset/liability/equity account
    ]);
    try {
      const sheet = await ReportingService.getBalanceSheet(1, '2026-12-31');
      assert.equal(sheet.totals.totalAssets, 1500); // 1000 + 200 + 0 + 300
      assert.equal(sheet.totals.totalLiabilities, 400); // 250 + 50 + 0 + 100
      assert.equal(sheet.totals.totalEquity, 1100);
      assert.equal(sheet.totals.netWorth, 1100);
      // Income is not an asset or liability; it reaches equity only as net income to date
      assert.equal(sheet.totals.netIncomeToDate, 9999);
      assert.ok(sheet.accounts.every((a) => a.account_type !== 'INCOME'));
    } finally {
      restore();
    }
  });

  it('every canonical ENUM type is either a balance-sheet or P&L type (no orphan types)', () => {
    const balanceSheetTypes = new Set([
      'BANK', 'ACCOUNTS_RECEIVABLE', 'OTHER_CURRENT_ASSETS', 'FIXED_ASSETS',
      'ACCOUNTS_PAYABLE', 'CREDIT_CARD', 'OTHER_CURRENT_LIABILITIES',
      'LONG_TERM_LIABILITIES', 'EQUITY'
    ]);
    const plTypes = new Set(['INCOME', 'OTHER_INCOME', 'COST_OF_GOODS_SOLD', 'EXPENSE', 'OTHER_EXPENSE']);
    for (const type of CANONICAL_TYPES) {
      assert.ok(
        balanceSheetTypes.has(type) || plTypes.has(type),
        `${type} is in the ENUM but classified by neither report`
      );
    }
    assert.equal(balanceSheetTypes.size + plTypes.size, CANONICAL_TYPES.length);
  });
});

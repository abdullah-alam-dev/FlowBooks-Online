// Reporting math: balance sheet aggregation/balance check, profit & loss
// computation, and accounts-receivable aging buckets.
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import {
  ChartOfAccount,
  Invoice,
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

describe('ReportingService.getBalanceSheet', () => {
  it('aggregates by account type and confirms the accounting equation', async () => {
    const restore = stub(ChartOfAccount, 'findAll', async () => [
      { account_type: 'BANK', opening_balance: '1000.00' },
      { account_type: 'FIXED_ASSETS', opening_balance: '500.00' },
      { account_type: 'ACCOUNTS_PAYABLE', opening_balance: '400.00' },
      { account_type: 'EQUITY', opening_balance: '1100.00' }
    ]);
    try {
      const sheet = await ReportingService.getBalanceSheet(1, '2026-12-31');
      assert.equal(sheet.totals.totalAssets, 1500);
      assert.equal(sheet.totals.totalLiabilities, 400);
      assert.equal(sheet.totals.totalEquity, 1100);
      assert.equal(sheet.totals.netWorth, 1100); // assets - liabilities
      assert.equal(sheet.isBalanced, true); // 1500 = 400 + 1100
    } finally {
      restore();
    }
  });

  it('balances after an invoice and a payment are posted (net income counted in equity)', async () => {
    const accounts = [
      { id: 1, account_type: 'BANK', opening_balance: '1000.00' },
      { id: 2, account_type: 'ACCOUNTS_RECEIVABLE', opening_balance: '0.00' },
      { id: 3, account_type: 'OTHER_CURRENT_LIABILITIES', opening_balance: '0.00' },
      { id: 4, account_type: 'EQUITY', opening_balance: '1000.00' },
      { id: 5, account_type: 'INCOME', opening_balance: '0.00' }
    ];
    // Ledger (debits - credits): invoice 110 = A/R 110 / income 100 + tax 10; payment 40 = bank 40 / A/R 40
    const ledger = new Map([[1, 40], [2, 70], [3, -10], [5, -100]]);
    const restores = [
      stub(ChartOfAccount, 'findAll', async () => accounts),
      stub(AccountingService, 'getLedgerNetByAccount', async () => ledger)
    ];
    try {
      const sheet = await ReportingService.getBalanceSheet(1, '2026-12-31');
      assert.equal(sheet.totals.totalAssets, 1110); // 1040 bank + 70 A/R
      assert.equal(sheet.totals.totalLiabilities, 10); // tax payable, positive on the credit side
      assert.equal(sheet.totals.totalEquity, 1000);
      assert.equal(sheet.totals.netIncomeToDate, 100);
      assert.equal(sheet.totals.totalLiabilitiesAndEquity, 1110);
      assert.equal(sheet.isBalanced, true);
    } finally {
      restores.forEach((r) => r());
    }
  });

  it('flags an out-of-balance sheet', async () => {
    const restore = stub(ChartOfAccount, 'findAll', async () => [
      { account_type: 'BANK', opening_balance: '900.00' },
      { account_type: 'ACCOUNTS_PAYABLE', opening_balance: '400.00' },
      { account_type: 'EQUITY', opening_balance: '400.00' }
    ]);
    try {
      const sheet = await ReportingService.getBalanceSheet(1, '2026-12-31');
      assert.equal(sheet.isBalanced, false);
    } finally {
      restore();
    }
  });

  it('treats missing account types as zero', async () => {
    const restore = stub(ChartOfAccount, 'findAll', async () => [
      { account_type: 'BANK', opening_balance: '250.00' }
    ]);
    try {
      const sheet = await ReportingService.getBalanceSheet(1, '2026-12-31');
      assert.equal(sheet.totals.totalLiabilities, 0);
      assert.equal(sheet.totals.totalEquity, 0);
      assert.equal(sheet.totals.netWorth, 250);
    } finally {
      restore();
    }
  });
});

describe('ReportingService.getProfitLossReport', () => {
  it('computes gross profit and net income from account movements', async () => {
    // Shape mirrors what the Sequelize include query returns: each account
    // with its in-period journal lines.
    const account = (account_type, total_debits, total_credits) => ({
      account_type,
      TransactionEntries: [{ debit_amount: total_debits, credit_amount: total_credits }]
    });
    const restore = stub(ChartOfAccount, 'findAll', async () => [
      account('INCOME', '100', '5100'), // income = credits - debits = 5000
      account('COST_OF_GOODS_SOLD', '2000', '0'), // COGS = debits - credits = 2000
      account('EXPENSE', '1200', '200') // expenses = 1000
    ]);
    try {
      const report = await ReportingService.getProfitLossReport(1, '2026-11-01', '2026-11-30');
      assert.equal(report.totals.totalIncome, 5000);
      assert.equal(report.totals.totalCOGS, 2000);
      assert.equal(report.totals.grossProfit, 3000);
      assert.equal(report.totals.totalExpenses, 1000);
      assert.equal(report.totals.netIncome, 2000);
    } finally {
      restore();
    }
  });

  it('reports a net loss when expenses exceed gross profit', async () => {
    const account = (account_type, total_debits, total_credits) => ({
      account_type,
      TransactionEntries: [{ debit_amount: total_debits, credit_amount: total_credits }]
    });
    const restore = stub(ChartOfAccount, 'findAll', async () => [
      account('INCOME', '0', '1000'),
      account('EXPENSE', '1500', '0')
    ]);
    try {
      const report = await ReportingService.getProfitLossReport(1, '2026-11-01', '2026-11-30');
      assert.equal(report.totals.grossProfit, 1000);
      assert.equal(report.totals.netIncome, -500);
    } finally {
      restore();
    }
  });
});

describe('ReportingService.getAccountsReceivableAging', () => {
  function daysAgo(n) {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return d;
  }

  it('buckets outstanding invoices by days overdue and totals them', async () => {
    const fakeInvoice = (due, balance) => ({
      due_date: due,
      balance_due: String(balance),
      toJSON() {
        return { due_date: this.due_date, balance_due: this.balance_due };
      }
    });
    const restore = stub(Invoice, 'findAll', async () => [
      fakeInvoice(daysAgo(0), 100), // current
      fakeInvoice(daysAgo(10), 200), // 1-30
      fakeInvoice(daysAgo(45), 300), // 31-60
      fakeInvoice(daysAgo(75), 400), // 61-90
      fakeInvoice(daysAgo(120), 500) // 90+
    ]);
    try {
      const aging = await ReportingService.getAccountsReceivableAging(1);
      assert.equal(aging.summary.current, 100);
      assert.equal(aging.summary['1-30'], 200);
      assert.equal(aging.summary['31-60'], 300);
      assert.equal(aging.summary['61-90'], 400);
      assert.equal(aging.summary['90+'], 500);
      assert.equal(aging.total_outstanding, 1500);
      assert.equal(aging.invoices.length, 5);
      assert.deepEqual(
        aging.invoices.map((i) => i.aging_category),
        ['current', '1-30', '31-60', '61-90', '90+']
      );
    } finally {
      restore();
    }
  });

  it('returns zeroed buckets when nothing is outstanding', async () => {
    const restore = stub(Invoice, 'findAll', async () => []);
    try {
      const aging = await ReportingService.getAccountsReceivableAging(1);
      assert.equal(aging.total_outstanding, 0);
      assert.deepEqual(aging.invoices, []);
    } finally {
      restore();
    }
  });
});

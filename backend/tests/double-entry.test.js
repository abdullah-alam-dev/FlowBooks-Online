// Double-entry invariants: Transaction.validateDoubleEntry and
// AccountingService transaction construction / balance updates / trial balance.
import { describe, it, after } from 'node:test';
import assert from 'node:assert/strict';
import {
  Transaction,
  TransactionEntry,
  ChartOfAccount,
  AccountingService,
  stub,
  makeFakeDbTransaction,
  stubSequelizeTransaction,
  closeDb
} from './helpers.js';

after(closeDb);

describe('Transaction.validateDoubleEntry', () => {
  it('accepts equal debits and credits', () => {
    assert.equal(
      Transaction.validateDoubleEntry([
        { debit_amount: 100, credit_amount: 0 },
        { debit_amount: 0, credit_amount: 100 }
      ]),
      true
    );
  });

  it('rejects unequal debits and credits', () => {
    assert.equal(
      Transaction.validateDoubleEntry([
        { debit_amount: 100, credit_amount: 0 },
        { debit_amount: 0, credit_amount: 90 }
      ]),
      false
    );
  });

  it('sums many entries and accepts string amounts (DECIMAL columns)', () => {
    assert.equal(
      Transaction.validateDoubleEntry([
        { debit_amount: '250.50', credit_amount: 0 },
        { debit_amount: 0, credit_amount: '100.25' },
        { debit_amount: 0, credit_amount: '150.25' }
      ]),
      true
    );
  });

  it('tolerates sub-cent rounding differences (< 0.01)', () => {
    assert.equal(
      Transaction.validateDoubleEntry([
        { debit_amount: 100.004, credit_amount: 0 },
        { debit_amount: 0, credit_amount: 100.0 }
      ]),
      true
    );
  });

  it('rejects differences of a cent or more', () => {
    assert.equal(
      Transaction.validateDoubleEntry([
        { debit_amount: 100.02, credit_amount: 0 },
        { debit_amount: 0, credit_amount: 100.0 }
      ]),
      false
    );
  });

  it('treats missing amounts as zero', () => {
    assert.equal(
      Transaction.validateDoubleEntry([{ debit_amount: 50 }, { credit_amount: 50 }]),
      true
    );
  });
});

describe('AccountingService.createTransaction', () => {
  it('rejects an unbalanced transaction and rolls back without persisting', async () => {
    const fake = makeFakeDbTransaction();
    let createCalled = false;
    const restores = [
      stubSequelizeTransaction(fake),
      stub(Transaction, 'create', async () => {
        createCalled = true;
        return { id: 1 };
      })
    ];
    try {
      await assert.rejects(
        AccountingService.createTransaction(
          { user_id: 1, transaction_type: 'journal', total_amount: 100 },
          [
            { account_id: 1, debit_amount: 100, credit_amount: 0 },
            { account_id: 2, debit_amount: 0, credit_amount: 60 }
          ]
        ),
        /Debits and credits must be equal/
      );
      assert.equal(createCalled, false);
      assert.equal(fake.calls.rollback, 1);
      assert.equal(fake.calls.commit, 0);
    } finally {
      restores.forEach((r) => r());
    }
  });

  it('persists a balanced transaction, its entries, and commits', async () => {
    const fake = makeFakeDbTransaction();
    const createdEntries = [];
    const balanceUpdates = [];
    const restores = [
      stubSequelizeTransaction(fake),
      stub(Transaction, 'create', async (data) => ({ id: 42, ...data })),
      stub(TransactionEntry, 'create', async (data) => {
        createdEntries.push(data);
        return data;
      }),
      stub(ChartOfAccount, 'findByPk', async (id) => ({
        id,
        balance: '0.00',
        update: async (vals) => balanceUpdates.push({ id, balance: vals.balance })
      }))
    ];
    try {
      const tx = await AccountingService.createTransaction(
        { user_id: 1, transaction_type: 'journal', total_amount: 75 },
        [
          { account_id: 1, debit_amount: 75, credit_amount: 0 },
          { account_id: 2, debit_amount: 0, credit_amount: 75 }
        ]
      );
      assert.equal(tx.id, 42);
      assert.equal(createdEntries.length, 2);
      assert.ok(createdEntries.every((e) => e.transaction_id === 42));
      assert.equal(fake.calls.commit, 1);
      assert.equal(fake.calls.rollback, 0);
      // Balance convention in updateAccountBalances: balance += debit - credit.
      assert.deepEqual(balanceUpdates, [
        { id: 1, balance: 75 },
        { id: 2, balance: -75 }
      ]);
    } finally {
      restores.forEach((r) => r());
    }
  });
});

describe('AccountingService.updateAccountBalances', () => {
  it('applies debit-minus-credit to the stored balance', async () => {
    let updated;
    const restore = stub(ChartOfAccount, 'findByPk', async () => ({
      balance: '200.00',
      update: async (vals) => {
        updated = vals.balance;
      }
    }));
    try {
      await AccountingService.updateAccountBalances(
        [{ account_id: 5, debit_amount: '30.50', credit_amount: '10.00' }],
        null
      );
      assert.equal(updated, 220.5);
    } finally {
      restore();
    }
  });

  it('skips entries whose account no longer exists', async () => {
    const restore = stub(ChartOfAccount, 'findByPk', async () => null);
    try {
      await AccountingService.updateAccountBalances(
        [{ account_id: 999, debit_amount: 10, credit_amount: 0 }],
        null
      );
    } finally {
      restore();
    }
  });
});

describe('AccountingService invoice/payment entry construction', () => {
  function captureEntries() {
    const created = [];
    const fake = makeFakeDbTransaction();
    const restores = [
      stubSequelizeTransaction(fake),
      stub(Transaction, 'create', async (data) => ({ id: 7, ...data })),
      stub(TransactionEntry, 'create', async (data) => {
        created.push(data);
        return data;
      }),
      stub(ChartOfAccount, 'findByPk', async (id) => ({
        id,
        balance: '0.00',
        update: async () => {}
      })),
      // Accounts Receivable resolves to account 7 for these tests.
      stub(AccountingService, 'getAccountIdByType', async () => 7)
    ];
    return { created, restores };
  }

  it('createInvoiceTransaction debits AR the invoice total and credits each line item', async () => {
    const { created, restores } = captureEntries();
    try {
      await AccountingService.createInvoiceTransaction(
        1,
        { total_amount: '100.00', invoice_date: '2026-12-01', invoice_number: 'INV-0001' },
        [
          { account_id: 11, line_total: 60, description: 'Consulting' },
          { account_id: 12, line_total: 40, description: 'Hosting' }
        ]
      );
      assert.equal(created.length, 3);
      const debit = created.find((e) => Number(e.debit_amount) > 0);
      assert.equal(debit.account_id, 7);
      assert.equal(Number(debit.debit_amount), 100);
      const creditTotal = created.reduce((s, e) => s + Number(e.credit_amount), 0);
      assert.equal(creditTotal, 100);
    } finally {
      restores.forEach((r) => r());
    }
  });

  it('createPaymentTransaction debits the paying account and credits AR equally', async () => {
    const { created, restores } = captureEntries();
    try {
      await AccountingService.createPaymentTransaction(
        1,
        { invoice_number: 'INV-0001' },
        { amount: '40.00', account_id: 3, payment_date: '2026-12-05' }
      );
      assert.equal(created.length, 2);
      const debit = created.find((e) => e.account_id === 3);
      const credit = created.find((e) => e.account_id === 7);
      assert.equal(Number(debit.debit_amount), 40);
      assert.equal(Number(credit.credit_amount), 40);
    } finally {
      restores.forEach((r) => r());
    }
  });

  it('getAccountIdByType throws a clear error when the account is missing', async () => {
    const restore = stub(ChartOfAccount, 'findOne', async () => null);
    try {
      await assert.rejects(
        AccountingService.getAccountIdByType(1, 'Accounts Receivable'),
        /Account not found: Accounts Receivable/
      );
    } finally {
      restore();
    }
  });
});

describe('AccountingService.getTrialBalance', () => {
  it('aggregates positive balances as debits and negative as credits', async () => {
    const restore = stub(ChartOfAccount, 'findAll', async () => [
      { balance: '250.00' },
      { balance: '-100.00' },
      { balance: '0.00' },
      { balance: '50.00' }
    ]);
    try {
      const tb = await AccountingService.getTrialBalance(1);
      assert.equal(tb.totals.debits, 300);
      assert.equal(tb.totals.credits, 100);
      assert.equal(tb.isBalanced, false);
    } finally {
      restore();
    }
  });

  it('reports isBalanced when debit and credit totals match', async () => {
    const restore = stub(ChartOfAccount, 'findAll', async () => [
      { balance: '100.00' },
      { balance: '-100.00' }
    ]);
    try {
      const tb = await AccountingService.getTrialBalance(1);
      assert.equal(tb.isBalanced, true);
    } finally {
      restore();
    }
  });
});

# Backend tests

## Run

```bash
cd backend
npm ci        # or npm install
npm test      # node --test tests/*.test.js  (Node 18+, no extra dependencies)
```

Current baseline (2026-12-06, Phase 4): **50 tests, 50 passing, 0 failing**
across 16 suites. The suite runs in ~2 s and needs **no live PostgreSQL**.

## How it works without a database

The models are bound to a Sequelize instance configured for PostgreSQL
(`config/postgres.js`), and importing them requires `PG_URL` to be a
syntactically valid URL. `tests/helpers.js` sets a dummy local URL (no
connection is ever made; the fire-and-forget `authenticate()` in the config
logs one harmless line) and the tests then **stub only the persistence
methods** — `Model.create/findOne/findAll/findByPk` and
`sequelize.transaction()` — so all service and model logic under test is the
real production code.

## Coverage

| Area | File | What is verified |
|---|---|---|
| Double-entry invariants | `tests/double-entry.test.js` | `Transaction.validateDoubleEntry` (balance, string DECIMAL amounts, sub-cent tolerance, ≥1¢ rejection); `AccountingService.createTransaction` rejects unbalanced entries with rollback and no persistence, commits balanced ones and writes entries against the transaction id; balance updates (debit − credit); invoice/payment entry construction (AR debit = invoice total, line-item credits sum to it, payment debit = credit); `getAccountIdByType` error; trial-balance aggregation and balance check |
| Invoice math | `tests/invoice-math.test.js` | `InvoiceItem` line-total hook (qty × price, discount, cent rounding, tax excluded from line total); `calculateTotalWithTax` splits; `Invoice.generateInvoiceNumber` sequencing (INV-0001 → INV-0010 → INV-1000); `Invoice.addPayment` accumulation; `InvoiceService.recordPayment` (full → `paid`, partial → `partial`, accumulation, overpayment rejected, zero/negative rejected, missing invoice rejected) |
| Reporting | `tests/reporting.test.js` | Balance-sheet aggregation and the accounting equation (assets = liabilities + equity, balanced and out-of-balance cases); P&L computation (income = credits − debits, gross profit, net income, net-loss case); AR aging buckets (current / 1-30 / 31-60 / 61-90 / 90+) and totals |
| Invoice creation | `tests/invoice-create.test.js` | `InvoiceService.createInvoice` end-to-end with stubbed persistence (totals = Σ line totals + per-item tax, generated invoice number, accounting transaction created for non-draft only, rollback on item failure); `Invoice.recalculateTotals` (tax split/rounding, amount_paid netting, plain-row fallback, transaction forwarding) |
| Reporting vocabulary | `tests/reporting-vocabulary.test.js` | Regression for defect 4 below: P&L query filters on the canonical ENUM types only; P&L/balance-sheet math operates on canonically typed accounts (incl. OTHER_INCOME/OTHER_EXPENSE and the full asset/liability groupings); every ENUM type is classified by one of the two reports |

## Defects found by this baseline (2026-12-06)

Fixed, because the suite could not run / the code could not execute at all
without the fix:

1. **`models/index.js` imported `./ChartofAccount.js`; the file is
   `ChartOfAccount.js`.** On case-sensitive filesystems (Linux, i.e. any
   production deploy) importing the models threw `ERR_MODULE_NOT_FOUND` —
   the backend could not start at all. Fixed the import casing.
2. **`services/ReportingService.js` used `TransactionEntry` in
   `getProfitLossReport` without importing it.** Every call threw
   `ReferenceError: TransactionEntry is not defined`. Added the import;
   the two P&L tests fail without it and pass with it.

Found by inspection in Phase 3, **fixed in Phase 4** (2026-12-06):

3. **`InvoiceService.createInvoice` called `invoice.recalculateTotals()`,
   which was defined nowhere.** Creating an invoice would have thrown at
   runtime once the flow reached that line. Fixed: `recalculateTotals` is
   now implemented on the Invoice model — total = Σ line totals (the
   InvoiceItem hook's discounted, cent-rounded values) + Σ per-item tax
   (via `calculateTotalWithTax`), balance_due = total − amount_paid,
   persisted via `update()`; `createInvoice` passes its DB transaction
   through so the recalculation reads the just-created items atomically.
   Covered by `tests/invoice-create.test.js`.
4. **Account-type vocabulary mismatch.** `ChartOfAccount.account_type` is an
   ENUM of `INCOME`, `EXPENSE`, `COST_OF_GOODS_SOLD`, `ACCOUNTS_RECEIVABLE`,
   … while `ReportingService` queried and compared `Income`, `Expense`,
   `Cost of Goods Sold`, `Asset`, `Liability`, `Equity`. Against real
   PostgreSQL data the P&L and balance-sheet queries would have matched
   nothing. The ENUM vocabulary is canonical — it is what the model allows,
   what account creation writes, what the frontend sends as option values
   (`ChartOfAccountDrawer.jsx`), and what the Aria tools query
   (`services/aria/erpTools.js` ACCOUNT_GROUPS) — so `ReportingService` was
   fixed to match: the P&L filters on `INCOME`/`OTHER_INCOME`/
   `COST_OF_GOODS_SOLD`/`EXPENSE`/`OTHER_EXPENSE` (credit-nature = income
   types; gross profit = income − COGS; other income/expense flow into net
   income, mirroring the Aria P&L), and the balance sheet aggregates the
   canonical asset/liability/equity groups. The Phase 3 reporting tests
   were updated to feed canonically typed accounts, and
   `tests/reporting-vocabulary.test.js` pins the behaviour.

## Adding tests

Put new files in `tests/` named `*.test.js`. Import shared setup from
`./helpers.js` (it exports the models, the three services, a `stub()`
helper with restore functions, and `makeFakeDbTransaction()`), and register
`after(closeDb)` so the Sequelize instance closes cleanly.

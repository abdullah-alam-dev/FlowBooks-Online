# Backend tests

## Run

```bash
cd backend
npm ci        # or npm install
npm test      # node --test tests/*.test.js  (Node 18+, no extra dependencies)
```

Current baseline (2026-12-07): **79 tests, 79 passing, 0 failing**. The suite needs **no live PostgreSQL**.

Because the unit tests stub persistence, they cannot catch problems that
only show up in real SQL (missing model associations, invalid ENUM values,
GROUP BY errors). For those there is an API smoke test that runs the core
flows against a running backend and a real database:

```bash
npm run server   # terminal 1 (uses backend/.env; point it at a development database)
npm run smoke    # terminal 2: 49 checks — auth, accounts, customers, invoices
                 # (tax, discount, partial payment, draft -> sent), P&L, balance
                 # sheet, trial balance, A/R aging, dashboard, tenant isolation,
                 # one-click demo companies (seeded books balance, isolated)
```

Aria itself was tested against the real Gemini models (about 40 chat turns on
a seeded demo company: all 13 tools, every figure compared with the reports
API, multi-turn context, English / Roman Urdu / Urdu, prompt injection,
system-prompt and cross-company requests, error paths) and in headless
Microsoft Edge (one-click demo, streaming, status chips, tables, RTL Urdu,
Stop, reload, history, mobile, sign-out). Those runs need a real API key, so
they are not part of `npm test`; the failure paths they exposed are covered by
the mocked Gemini tests below.
```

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
| Double-entry invariants | `tests/double-entry.test.js` | `Transaction.validateDoubleEntry` (balance, string DECIMAL amounts, sub-cent tolerance, ≥1¢ rejection); `AccountingService.createTransaction` rejects unbalanced entries with rollback and no persistence, commits balanced ones and writes entries against the transaction id; balance updates (debit − credit); invoice/payment entry construction (AR debit = invoice total, line-item credits sum to it, payment debit = credit); `getAccountIdByType` error; tax credited to Sales Tax Payable; lines without an account rejected; cross-company accounts rejected; caller-owned DB transaction not committed; trial balance (normal-side opening balances, balanced/unbalanced) |
| Invoice math | `tests/invoice-math.test.js` | `InvoiceItem` line-total hook (qty × price, discount, cent rounding, tax excluded from line total); `calculateTotalWithTax` splits; `Invoice.generateInvoiceNumber` sequencing (INV-0001 → INV-0010 → INV-1000); `Invoice.addPayment` accumulation; `InvoiceService.recordPayment` (full → `paid`, partial → `partial`, accumulation, overpayment rejected, zero/negative rejected, missing invoice rejected) |
| Reporting | `tests/reporting.test.js` | Balance-sheet aggregation and the accounting equation (assets = liabilities + equity + net income to date, incl. after a posted invoice and payment; out-of-balance case); P&L computation (income = credits − debits, gross profit, net income, net-loss case); AR aging buckets (current / 1-30 / 31-60 / 61-90 / 90+) and totals |
| Invoice creation | `tests/invoice-create.test.js` | `InvoiceService.createInvoice` end-to-end with stubbed persistence (totals = Σ line totals + per-item tax, generated invoice number, accounting transaction created for non-draft only from the server-computed items, rollback on item failure, other company's customer rejected, empty invoices rejected, client-supplied amounts ignored); `Invoice.recalculateTotals` (tax split/rounding, amount_paid netting, plain-row fallback, transaction forwarding) |
| Aria model cascade | `tests/aria-gemini.test.js` | Against a mocked Gemini REST endpoint: a 503 after text was streamed sends `reset` and the fallback model writes the whole answer; a 429 before any text falls back without a reset; a rejected key is not retried; tool results are sent back to the model; when every model is rate limited Aria waits once for the first to recover and then answers |
| Aria stall detection | `tests/aria-stall.test.js` | A model that sends nothing within `ARIA_FIRST_CHUNK_TIMEOUT_MS` is abandoned and the fallback answers |
| Aria language | `tests/aria-language.test.js` | English / Roman Urdu / Urdu detection, no-letter input, short replies keep the previous language, clear switches take effect immediately |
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

## Defects found by the 2026-12-07 audit (all fixed)

Found by running the API against a real PostgreSQL (and confirmed on the live
demo), each now covered by `npm run smoke` and, where the logic is testable
without a database, by the unit suite:

5. **Missing model associations** (Invoice↔Customer/InvoiceItem,
   TransactionEntry↔Transaction, account parent/children): `GET /invoices`,
   `GET /invoices/:id`, `PUT /invoices/:id`, `GET /customers/:id`, the P&L,
   A/R aging, sales-by-customer and `DELETE /accounts/:id` all failed.
6. **Missing `Op` / `sequelize` imports**: customer search, invoice stats,
   both dashboard endpoints and `/accounts/summary` threw `ReferenceError`.
7. **Invoice status ENUM had no `partial`**: every part payment failed.
   (`sync()` adds the value to existing databases.)
8. **Issued invoices could not be created**: the ledger posting used the raw
   request's (absent) line totals and ignored tax, so debits never equalled
   credits. Lines now credit their income account with the computed line
   total and the tax goes to a *Sales Tax Payable* account.
9. **Invoice numbers were unique across all companies**, so a second company
   could never issue INV-0001. Now unique per company (startup drops the old
   constraint).
10. **Tenant isolation holes**: any user could list every user's email and
    edit or delete any user (`/users`, `/users/:id`); invoice an other
    company's customer; post to (and change the balance of) another
    company's accounts; move a customer to another company via `user_id`.
11. **Report signs**: liabilities/equity came out negative, opening balances
    were ignored, `as_of_date` was ignored and net income never reached
    equity, so the balance sheet could not balance. Reports now use opening
    balance + ledger entries up to the date, on each account's normal side.
12. Smaller: payments on drafts and non-numeric amounts were accepted;
    `draft → sent` via `PUT` never posted to the ledger; clients could set
    totals/`amount_paid`/`balance` directly; `due_date` default never ran
    (validation fired first); overdue detection compared a string to a Date.

## Defects found by testing Aria with the real model (2026-12-07, all fixed)

13. **Answers cut short by "model overloaded" errors**: when Gemini returned
    503/429 after Aria had started typing, the half answer was kept and the
    user saw "check your internet connection". The stream now sends `reset`,
    the next model writes a complete answer, and errors name the real cause
    (AI busy / unreachable / key rejected / key missing).
14. **Everything busy meant an immediate failure**: if all models were rate
    limited at once Aria gave up. It now waits once (up to 30 s, with a
    "busy, retrying" status) for the first model to recover.
15. **"Total billed (year)" was all-time**: the overview tool's field names
    were ambiguous and the model labelled all-time totals as this year's.
16. **Product SKUs were unique across all companies**, so a second company
    (and the second demo company) could not use the same SKU. Now unique per
    company (startup drops the old constraint).
17. Prompt hardening: Aria now refuses to reveal its instructions or tool
    list and never confirms that other companies exist.
18. `npm run smoke` never defined its API base URL, so it crashed before the
    first check.

## Adding tests

Put new files in `tests/` named `*.test.js`. Import shared setup from
`./helpers.js` (it exports the models, the three services, a `stub()`
helper with restore functions, and `makeFakeDbTransaction()`), and register
`after(closeDb)` so the Sequelize instance closes cleanly.

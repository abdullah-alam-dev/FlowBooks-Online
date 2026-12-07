// API smoke test: walks the core accounting flows against a RUNNING backend
// (with a real PostgreSQL behind it) and checks the numbers end to end.
//   npm run server            # in one terminal
//   npm run smoke             # or: node scripts/api-smoke.mjs http://localhost:8080/api/v1
// It registers two throwaway companies and two demo companies, so point it at a development database.
const API = (process.argv[2] || 'http://localhost:8080/api/v1').replace(/[/]$/, '');
const results = [];
const check = (name, cond, detail) => { results.push([cond ? 'PASS' : 'FAIL', name, cond ? '' : JSON.stringify(detail).slice(0, 400)]); };
async function call(method, path, token, body) {
  const res = await fetch(API + path, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
  let json; try { json = await res.json(); } catch { json = null; }
  return { status: res.status, json };
}
const stamp = Date.now();
const reg = async (n) => (await call('POST', '/users/register', null, { email: `e2e${n}-${stamp}@example.com`, password: 'Passw0rd!x', company_name: `E2E ${n}` }));
let r = await reg('a'); check('register', r.status === 201, r); const A = r.json.data.token;
r = await call('POST', '/users/login', null, { email: `e2ea-${stamp}@example.com`, password: 'Passw0rd!x' }); check('login', r.status === 200 && r.json.data.token, r);
r = await call('POST', '/users/login', null, { email: `e2ea-${stamp}@example.com`, password: 'wrong' }); check('login wrong password -> 401', r.status === 401, r);
r = await call('POST', '/users/register', null, { email: `x-${stamp}@example.com` }); check('register without password -> 400', r.status === 400, r);
r = await call('GET', '/users/me', A); check('me', r.status === 200 && r.json.data.user.email.startsWith('e2ea'), r);
r = await call('GET', '/users', A); check('GET /users (list all users) not exposed', r.status === 404, r);
r = await call('GET', '/users/1', A); check('GET /users/:id not exposed', r.status === 404, r);
r = await call('GET', '/accounts', null); check('no token -> 401', r.status === 401, r);

const acct = async (number, name, type, opening = 0) => (await call('POST', '/accounts', A, { account_number: number, account_name: name, account_type: type, opening_balance: opening, balance: 12345 })).json.data;
const bank = await acct('1000', 'Cash at Bank', 'BANK', 1000);
const ar = await acct('1200', 'Trade Debtors', 'ACCOUNTS_RECEIVABLE');
const tax = await acct('2200', 'Sales Tax Payable', 'OTHER_CURRENT_LIABILITIES');
const eq = await acct('3000', "Owner's Equity", 'EQUITY', 1000);
const sales = await acct('4000', 'Sales', 'INCOME');
check('account create ignores client balance', Number(bank.balance) === 1000 && Number(eq.balance) === -1000, { bank, eq });
r = await call('GET', '/accounts', A); check('list accounts', r.status === 200 && r.json.data.length === 5, r);
r = await call('GET', '/accounts/summary', A); check('accounts summary', r.status === 200, r);
r = await call('POST', '/customers', A, { customer_name: 'Ali Traders', email: 'ali@example.com' }); check('create customer', r.status === 201, r); const cust = r.json.data;
r = await call('GET', '/customers?search=ali', A); check('search customers', r.status === 200 && r.json.data.length === 1, r);

// invoice 1: 2 x 50 @ 10% tax = 110, sent -> posts to ledger
r = await call('POST', '/invoices', A, { invoice_data: { customer_id: cust.id, invoice_date: '2026-12-01', due_date: '2099-12-31', status: 'sent' }, line_items: [{ description: 'Consulting', quantity: 2, unit_price: 50, tax_rate: 10, account_id: sales.id }] });
check('create sent invoice with tax', r.status === 201 && Number(r.json.data.total_amount) === 110 && r.json.data.invoice_number === 'INV-0001', r);
const inv1 = r.json.data;
// invoice 2: draft, discount
r = await call('POST', '/invoices', A, { invoice_data: { customer_id: cust.id, invoice_date: '2026-12-02', status: 'draft' }, line_items: [{ description: 'Hosting', quantity: 3, unit_price: 20, discount_rate: 10, account_id: sales.id }] });
check('create draft invoice (discount, default due date)', r.status === 201 && Number(r.json.data.total_amount) === 54 && r.json.data.invoice_number === 'INV-0002' && r.json.data.due_date === '2027-01-01', r);
const inv2 = r.json.data;
r = await call('GET', '/invoices', A); check('list invoices', r.status === 200 && r.json.data.length === 2 && r.json.data[0].Customer, r);
r = await call('GET', `/invoices/${inv1.id}`, A); check('get invoice with items', r.status === 200 && r.json.data.InvoiceItems.length === 1, r);
r = await call('GET', '/invoices/stats', A); check('invoice stats', r.status === 200, r);
r = await call('POST', `/invoices/${inv2.id}/payment`, A, { amount: 10, account_id: bank.id }); check('payment on draft rejected', r.status === 400, r);
r = await call('POST', `/invoices/${inv1.id}/payment`, A, { amount: 40, account_id: bank.id }); check('partial payment', r.status === 200 && r.json.data.status === 'partial' && Number(r.json.data.balance_due) === 70, r);
r = await call('POST', `/invoices/${inv1.id}/payment`, A, { amount: 100, account_id: bank.id }); check('overpayment rejected', r.status === 400, r);
r = await call('POST', `/invoices/${inv1.id}/payment`, A, { amount: 'abc', account_id: bank.id }); check('non-numeric payment rejected', r.status === 400, r);
r = await call('PUT', `/invoices/${inv2.id}`, A, { status: 'sent', total_amount: 1 }); check('draft -> sent posts invoice, ignores amounts', r.status === 200 && r.json.data.status === 'sent' && Number(r.json.data.total_amount) === 54, r);
r = await call('PUT', `/invoices/${inv1.id}`, A, { status: 'paid' }); check('manual status -> paid rejected', r.status === 400, r);

r = await call('GET', '/reports/trial-balance', A);
check('trial balance balances', r.status === 200 && r.json.data.isBalanced && r.json.data.totals.debits === 1164, r.json);
r = await call('GET', '/reports/balance-sheet', A);
check('balance sheet balances', r.status === 200 && r.json.data.isBalanced && r.json.data.totals.totalAssets === 1164 && r.json.data.totals.totalLiabilities === 10 && r.json.data.totals.netIncomeToDate === 154, r.json?.data?.totals);
r = await call('GET', '/reports/balance-sheet?as_of_date=2026-11-30', A);
check('balance sheet as of an earlier date', r.status === 200 && r.json.data.totals.totalAssets === 1000 && r.json.data.isBalanced, r.json?.data?.totals);
r = await call('GET', '/reports/profit-loss?start_date=2026-01-01&end_date=2026-12-31', A);
check('P&L', r.status === 200 && r.json.data.totals.totalIncome === 154 && r.json.data.totals.netIncome === 154, r.json?.data?.totals || r.json);
r = await call('GET', '/reports/profit-loss?start_date=2026-12-02&end_date=2026-12-31', A);
check('P&L date range', r.status === 200 && r.json.data.totals.totalIncome === 54, r.json?.data?.totals || r.json);
r = await call('GET', '/reports/accounts-receivable-aging', A); check('AR aging', r.status === 200 && r.json.data.total_outstanding === 124, r.json);
r = await call('GET', '/reports/sales-by-customer?start_date=2026-01-01&end_date=2026-12-31', A); check('sales by customer', r.status === 200 && r.json.data.length === 1, r.json);
r = await call('GET', '/dashboard', A); check('dashboard', r.status === 200, r.json);
r = await call('GET', '/dashboard/quick-stats', A); check('dashboard quick stats', r.status === 200, r.json);
r = await call('GET', `/customers/${cust.id}`, A); check('customer with balance', r.status === 200 && r.json.data.total_balance === 124, r.json);
r = await call('DELETE', `/accounts/${tax.id}`, A); check('delete account with transactions refused (clear message)', r.status === 400 && /transactions/.test(r.json.error), r.json);
r = await call('POST', '/accounts', A, { account_number: '6000', account_name: 'Unused', account_type: 'EXPENSE' }); const unused = r.json.data;
r = await call('DELETE', `/accounts/${unused.id}`, A); check('delete unused account', r.status === 200, r.json);

// Tenant isolation with a second company
r = await reg('b'); const B = r.json.data.token;
r = await call('POST', '/customers', B, { customer_name: 'B customer' }); const custB = r.json.data;
r = await call('POST', '/accounts', B, { account_number: '4000', account_name: 'Sales', account_type: 'INCOME' }); const salesB = r.json.data;
await call('POST', '/accounts', B, { account_number: '1200', account_name: 'Accounts Receivable', account_type: 'ACCOUNTS_RECEIVABLE' });
r = await call('POST', '/invoices', B, { invoice_data: { customer_id: custB.id, due_date: '2099-12-31', status: 'sent' }, line_items: [{ description: 'x', quantity: 1, unit_price: 10, account_id: salesB.id }] });
check('second company can issue its own INV-0001', r.status === 201 && r.json.data.invoice_number === 'INV-0001', r.json);
r = await call('GET', `/invoices/${inv1.id}`, B); check("B cannot read A's invoice", r.status === 404, r.json);
r = await call('GET', `/customers/${cust.id}`, B); check("B cannot read A's customer", r.status === 404, r.json);
r = await call('POST', '/invoices', B, { invoice_data: { customer_id: cust.id, due_date: '2099-12-31', status: 'draft' }, line_items: [{ description: 'x', quantity: 1, unit_price: 10 }] });
check("B cannot invoice A's customer", r.status === 400, r.json);
r = await call('POST', '/invoices', B, { invoice_data: { customer_id: custB.id, due_date: '2099-12-31', status: 'sent' }, line_items: [{ description: 'x', quantity: 1, unit_price: 10, account_id: sales.id }] });
check("B cannot post to A's income account", r.status === 400, r.json);
r = await call('PUT', `/customers/${custB.id}`, B, { user_id: 1, customer_name: 'renamed' });
check('customer cannot be moved to another company', r.status === 200 && r.json.data.user_id !== 1 && r.json.data.customer_name === 'renamed', r.json);
r = await call('GET', '/reports/trial-balance', A); check("A's trial balance unaffected by B", r.json.data.totals.debits === 1164, r.json.data.totals);

// One-click demo: each call gets its own freshly seeded, balanced sample company
r = await call('POST', '/users/demo'); check('demo login', r.status === 201 && r.json.data.token && r.json.data.user.is_demo === true, r.json);
const D1 = r.json?.data?.token;
r = await call('POST', '/users/demo'); check('second demo company (no shared SKU/number clashes)', r.status === 201, r.json);
const D2 = r.json?.data?.token;
r = await call('GET', '/reports/trial-balance', D1); check('demo trial balance balances', r.status === 200 && r.json.data.isBalanced && r.json.data.totals.debits === 4482700, r.json?.data?.totals);
r = await call('GET', '/reports/balance-sheet', D1); check('demo balance sheet balances', r.status === 200 && r.json.data.isBalanced, r.json?.data?.totals);
r = await call('GET', '/reports/accounts-receivable-aging', D2); check('demo AR aging', r.status === 200 && r.json.data.total_outstanding === 1043861, r.json?.data);
r = await call('GET', `/invoices/${inv1.id}`, D1); check("demo company cannot read A's invoice", r.status === 404, r.json);

for (const [s, n, d] of results) console.log(`${s}  ${n}${d ? '  -> ' + d : ''}`);
console.log(`${results.filter((x) => x[0] === 'PASS').length}/${results.length} passed`);
process.exitCode = results.every((x) => x[0] === 'PASS') ? 0 : 1;

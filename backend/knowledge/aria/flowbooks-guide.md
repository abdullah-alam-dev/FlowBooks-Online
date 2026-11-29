# FlowBooks Online — Aria Knowledge Base

This file is Aria's help-center knowledge. Each "## " section becomes a searchable chunk.
Keep it accurate: when a screen or feature changes in the app, update the matching section here.
Aria re-reads this folder every time the backend starts. Any additional .md file placed in
backend/knowledge/aria/ is indexed automatically.

## What is FlowBooks Online
FlowBooks Online is a web-based accounting and ERP system for small and medium businesses. It keeps the books with double-entry accounting: every financial event is stored as a transaction whose debits equal its credits, so the books always balance.
Main building blocks: Chart of Accounts, Customers, Vendors, Products and Services, Invoices, Payments, Transactions (journal), and financial Reports (Profit and Loss, Balance Sheet, Trial Balance, Accounts Receivable Aging, Sales by Customer).
Every company's data is private: each user account only sees its own accounts, customers, invoices and reports.
Keywords: flowbooks kya hai, what is flowbooks, about, ERP, accounting software, bookkeeping.

## Who is Aria and what can Aria do
Aria is the AI assistant built into FlowBooks Online. Open Aria with the round chat button at the bottom-right of any admin screen, or open the full-page view from the "Aria AI" item in the sidebar (address /admin/aria).
Aria can:
- Answer questions about your live business data: customers, invoices, products and services, vendors, chart of accounts, transactions, sales trends, receivables and overdue invoices.
- Prepare reports on request: profit and loss, balance sheet, trial balance, accounts receivable aging, sales by customer, sales by product, sales by month.
- Explain how to do things in FlowBooks Online step by step.
- Explain accounting concepts such as debits and credits, accrual vs cash, gross profit or aging.
- Reply in English, Roman Urdu, or Urdu script — Aria answers in the same language you write in.
Aria is read-only: it never creates, edits or deletes records. It tells you where in the app to make the change instead.
Aria only works with the company you are logged in as, and it only answers questions related to FlowBooks Online, your business data, and accounting.
Keywords: aria kya kar sakti hai, chatbot, assistant, help, madad, AI.

## Aria conversations and history
Every conversation with Aria is saved to your account. Each conversation gets a short title automatically after the first answer.
- Start a new conversation with the "New chat" (pencil / plus) button.
- Open older conversations from the history list (clock icon in the chat window, or the left panel on the full-page Aria screen).
- Rename or delete a conversation from the history list.
- While Aria is answering you can press the Stop button to stop the answer.
- Use the copy button under an answer to copy it.
Aria remembers the earlier messages of the current conversation, so follow-up questions such as "and last month?" work.
Keywords: purani chat, history, new chat, delete chat, rename, stop.

## Creating an account and logging in
To register a new company:
1. Open the Register page (address /register).
2. Enter your email, a password and the same password again in Confirm Password.
3. Enter your company details: company name, accounting method (Accrual or Cash), fiscal year start date, currency and timezone.
4. Submit. After registering you are sent to the Login page.
To log in, open /login, enter your email and password, and click Sign in. After a successful login you are taken to the Dashboard (/admin).
Your login session lasts 7 days by default. When it expires you must log in again; Aria will also ask you to log in again if your session has expired.
Supported currencies on registration: USD, EUR, GBP, CAD, AUD, INR.
Keywords: register, sign up, account banana, login nahi ho raha, password, session expired.

## Navigating the FlowBooks dashboard
The admin area uses a black sidebar on the left and a top bar.
Sidebar items: Dashboard, Invoices, Customers, Transactions, Expenses, Reports, Settings, and Aria AI.
- Click the arrow at the top of the sidebar, or the sidebar icon in the top bar, to collapse or expand the sidebar.
- Clicking "Transactions" opens a small menu: Bank transactions, App transactions, Receipts, Reconcile, Rules, and Chart of accounts.
- The gear icon in the top bar opens the settings menu (company, lists, tools and profile shortcuts). "Chart of accounts" in that menu opens the Chart of Accounts screen.
- The bell icon shows notifications and the user icon (top right) shows account options.
On phones and small screens, use the menu (three lines) button at the top-left to open the sidebar.
Note: some screens (Customers, Expenses, Reports, Settings, and several Transactions sub-screens) are still being built in the interface. You can already ask Aria for the data and reports behind them.
Keywords: menu, sidebar, kahan hai, where is, navigation, screen.

## Chart of Accounts overview
The Chart of Accounts is the list of all accounts your business uses to record money. Open it from Transactions → Chart of accounts (address /admin/chartofaccounts), or from the gear menu → Chart of accounts.
The screen lists every account with its number, name, type, detail type and balance. You can filter the list by name or number and choose All / Active / Inactive.
Each account has: account number (unique within your company), account name, account type, detail type (subtype), optional parent account, opening balance, current balance, description, and an active flag.
Keywords: chart of accounts, accounts list, khata, COA, ledger accounts.

## How to create a new account in the Chart of Accounts
1. Go to Transactions → Chart of accounts.
2. Click the green "New" button at the top-right. A "New account" panel opens on the right.
3. Fill in the required fields (marked *): Account number (for example 1001), Account name (for example Checking Account), Account type, and Detail type. The Detail type list changes according to the account type you choose.
4. Optional: tick "Make this a subaccount" and choose the Parent Account; enter an Opening balance and its "As of" date; add a Description.
5. Save. The new account appears in the list straight away.
The account number must be unique for your company — if it is already used you will see "Account number already exists for this user".
Keywords: naya account kaise banaye, new account, add account, account banana, create ledger.

## Account types and detail types
FlowBooks uses these account types (with their detail types):
- Bank (asset): Checking, Savings, Money Market, Cash on Hand.
- Accounts Receivable (asset): money customers owe you.
- Other Current Assets: Inventory, Undeposited Funds, Prepaid Expenses, Employee Advances.
- Fixed Assets: Vehicles, Buildings, Equipment, Furniture, Leasehold Improvements.
- Accounts Payable (liability): money you owe vendors.
- Credit Card (liability).
- Other Current Liabilities: Sales Tax Payable, Payroll Liabilities, Short Term Loan.
- Long Term Liabilities: Long Term Loan, Mortgage Payable.
- Equity: Owners Equity, Retained Earnings, Common Stock, Paid-in Capital.
- Income: Service Revenue, Product Sales, Consulting Fees, Interest Income.
- Cost of Goods Sold: Cost of Sales, Materials, Labor, Shipping.
- Expense: Rent, Utilities, Salaries, Office Supplies, Advertising, Travel.
- Other Income: Gain on Sale, Other Revenue.
- Other Expense: Loss on Sale, Bank Fees, Penalties.
Assets, liabilities and equity appear on the Balance Sheet. Income, cost of goods sold and expenses appear on the Profit and Loss report.
Keywords: account type, detail type, asset, liability, equity, income, expense, kis type ka account.

## Subaccounts and opening balances
A subaccount is an account placed under a parent account, for example "Meezan Bank" under "Bank Accounts". Tick "Make this a subaccount" in the New account panel and choose the parent. Reports can then group child accounts under the parent.
An opening balance is the amount already in the account on the day you start using FlowBooks. Enter it in "Opening balance" with the "As of" date when you create the account.
Keywords: sub account, parent account, opening balance, shuru ka balance.

## Deleting or deactivating an account
Deleting an account in FlowBooks makes it inactive instead of erasing it, so history is preserved. Inactive accounts are hidden from the normal list; choose "Inactive" or "All" in the filter to see them.
An account cannot be deleted if it already has transactions or has subaccounts under it. Move or remove the subaccounts first; accounts with transactions should simply be kept or marked inactive.
Keywords: delete account, account khatam, inactive, remove account.

## Customers
A customer is a person or company you sell to. Each customer has: customer name (required), email, phone, billing address, shipping address, payment terms (default "Net 30"), tax ID, notes, and an active flag.
A customer's outstanding balance is the total "balance due" of their unpaid invoices.
Deleting a customer makes them inactive; their invoices and history stay in the books.
The Customers screen in the sidebar is still being built. Meanwhile you can ask Aria things like "show my customers", "who owes me the most?", or "details of customer Ali Traders".
Keywords: customer, client, gahak, grahak, customer ka balance, kis ne paise dene hain.

## Vendors
A vendor (supplier) is a business you buy from. Each vendor has: vendor name, email, phone, address, contact person, website, payment terms (default Net 30), tax ID, your account number with the vendor, currency, credit limit, current balance (what you owe), notes, and an active flag.
Ask Aria "list my vendors" or "how much do I owe vendor X".
Keywords: vendor, supplier, payable, jis se maal khareeda.

## Products and services
Products and services are the items you sell or buy. Each item has an item type (product, service, or non-inventory), item name, description, SKU (unique code), sales price, cost, an income account (where its sales are recorded) and an expense account.
When an item is used on an invoice line, the sale is credited to its income account.
Ask Aria "list my products", "which product sells the most?", or "what is the price of item X".
Keywords: product, service, item, maal, price, SKU, inventory.

## Invoices
An invoice is a bill you send to a customer. Each invoice has an invoice number (generated automatically as INV-0001, INV-0002, ...), customer, invoice date, due date (30 days after the invoice date if you do not choose one), status, total amount, amount paid, balance due, notes and terms.
Each invoice line has a description, optional product or service, quantity, unit price, discount rate (%), tax rate (%), line total and an income account. Line total = quantity × unit price − discount.
Invoice statuses:
- draft — not sent yet; no accounting entry is posted.
- sent — sent to the customer and waiting for payment.
- paid — fully paid (balance due is zero).
- overdue — due date has passed and money is still owed.
- cancelled — voided; not counted in sales.
An invoice is treated as overdue when its due date is in the past and it still has a balance due.
The Invoices screen in the sidebar is still being built. You can ask Aria for any invoice information, e.g. "show unpaid invoices", "details of INV-0004", "overdue invoices of Ali Traders".
Keywords: invoice, bill, invoice kaise banaye, unpaid, overdue, baqaya, invoice status.

## What happens in the books when an invoice is created or paid
When an invoice is saved with any status other than draft, FlowBooks automatically posts a double-entry transaction:
- Debit Accounts Receivable for the invoice total (the customer now owes you).
- Credit the income account of each invoice line (you earned revenue).
When a payment is recorded against an invoice:
- Debit the Bank or Cash account that received the money.
- Credit Accounts Receivable (the customer owes less).
The invoice's amount paid goes up and its balance due goes down. A payment cannot be larger than the balance due. When the balance due reaches zero the invoice becomes paid.
For this to work your Chart of Accounts must contain an active account named "Accounts Receivable".
Keywords: journal entry, posting, payment receive, payment record, double entry invoice, paisay mil gaye.

## Transactions and double-entry bookkeeping
Every financial event is stored as a transaction with two or more lines (entries). Each line hits one account with either a debit or a credit — never both. Total debits must equal total credits, otherwise FlowBooks rejects the transaction.
Transaction types: invoice, payment, expense, journal, transfer, opening_balance. Each transaction has a date, reference number, description and total amount.
Debit and credit rules:
- Assets and expenses increase with a debit and decrease with a credit.
- Liabilities, equity and income increase with a credit and decrease with a debit.
Keywords: transaction, journal, double entry, debit credit, naam jama, entry.

## Reports in FlowBooks
FlowBooks can produce these reports (ask Aria for any of them, optionally with dates such as "this year" or "last month"):
- Profit and Loss (Income Statement): income minus cost of goods sold = gross profit; gross profit minus expenses = net profit, for a date range.
- Balance Sheet: assets, liabilities and equity as of a date. Assets should equal liabilities plus equity.
- Trial Balance: every account's total debits and credits; total debits must equal total credits.
- Accounts Receivable Aging: unpaid customer invoices grouped by how late they are — current (not yet due), 1–30, 31–60, 61–90 and over 90 days overdue.
- Sales by Customer: sales, invoice count and outstanding balance per customer for a period.
- Sales by Product and Sales by Month: what sells and how sales trend over time.
The Reports screen in the sidebar is still being built; Aria can prepare these reports right now from your live data.
Keywords: report, profit loss, P&L, balance sheet, trial balance, aging, munafa, nuksan, sales report.

## Accrual vs cash accounting
You choose the accounting method when you register.
- Accrual: income is recorded when you invoice and expenses when you are billed, even if no money has moved yet. Gives the truest picture of profit. FlowBooks defaults to accrual.
- Cash: income is recorded when money is received and expenses when they are paid.
Keywords: accrual, cash basis, accounting method.

## Accounting glossary
- Accounts Receivable (A/R): money customers owe you for invoices.
- Accounts Payable (A/P): money you owe vendors.
- Gross profit: income minus cost of goods sold.
- Net income / net profit: gross profit minus operating expenses (and other expenses), plus other income.
- Cost of Goods Sold (COGS): direct cost of the products you sold.
- Equity: the owners' share of the business = assets − liabilities.
- Retained earnings: profits kept in the business from previous periods.
- Fiscal year: your company's 12-month accounting year, starting on the fiscal year start date chosen at registration.
- Aging: how many days an unpaid invoice is past its due date.
- Payment terms: how long a customer has to pay, e.g. Net 30 = 30 days after the invoice date.
Keywords: meaning, matlab, definition, kya hota hai.

## Troubleshooting
- "Invalid email or password" when logging in: check the email and password; passwords are case-sensitive.
- "Unable to connect to server": the FlowBooks backend is not running or cannot be reached. The backend must be running (npm run server in the backend folder) and PostgreSQL must be running.
- "Access denied" / "Invalid token" / session expired: log out and log in again.
- Aria says it is not configured or not available: the GEMINI_API_KEY is missing from backend/.env, or the backend needs a restart after adding it.
- Aria says the AI service is busy: Google's AI service is temporarily rate-limited or overloaded; wait a few seconds and try again.
- A new account will not save: make sure all required fields are filled and the account number is not already used.
- Invoice posting fails with "Account not found: Accounts Receivable": create an active account named exactly "Accounts Receivable" in the Chart of Accounts.
Keywords: error, masla, problem, kaam nahi kar raha, not working, issue.

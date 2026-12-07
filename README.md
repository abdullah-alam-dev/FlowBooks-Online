<div align="center">

<img src="docs/banner.svg" alt="FlowBooks Online — talk to your books" width="100%"/>

<br/>

<img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 19"/>
<img src="https://img.shields.io/badge/Vite-7-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 7"/>
<img src="https://img.shields.io/badge/Express-5-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express 5"/>
<img src="https://img.shields.io/badge/PostgreSQL-18-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL 18"/>
<img src="https://img.shields.io/badge/Google_Gemini-AI-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white" alt="Google Gemini"/>
<img src="https://img.shields.io/badge/Tailwind-CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS"/>
<a href="https://github.com/abdullah-alam-dev/FlowBooks-Online/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/abdullah-alam-dev/FlowBooks-Online/ci.yml?branch=main&style=for-the-badge&label=CI" alt="CI status"/></a>

<h3>Aria — an AI accounting assistant you can <i>talk</i> to.</h3>

<p>
<b>Aria</b> answers questions about a business in plain language. She reads the company's <b>live double-entry ledger</b><br/>
through 13 read-only tools, does the maths, and replies with real numbers, tables and reports<br/>
in <b>English</b>, <b>Roman Urdu</b> or <b>اردو</b>. Aria is the AI layer of <b>FlowBooks Online</b>, an accounting back end built for it.
</p>

<a href="https://render.com/deploy?repo=https://github.com/abdullah-alam-dev/FlowBooks-Online"><img src="https://render.com/images/deploy-to-render-button.svg" alt="Deploy to Render" height="36"/></a>

<a href="https://abdullah-code-causa-ai.hf.space/flowbooks"><b>▶ Live demo</b></a> ·
<a href="#-try-the-demo-in-two-minutes">Demo walkthrough</a> ·
<a href="#-meet-aria">Meet Aria</a> ·
<a href="#-see-it-in-action">Screenshots</a> ·
<a href="#-how-aria-thinks">How it works</a> ·
<a href="#-quick-start">Quick start</a> ·
<a href="#-api">API</a> ·
<a href="#-project-structure">Structure</a>

</div>

> **Live demo:** https://abdullah-code-causa-ai.hf.space/flowbooks — click **Try Aria with a demo company**. No sign-up: you get your own private sample company, deleted after 24 hours.

---

## ✦ The idea in ten seconds

Accounting software is full of answers, buried under menus, filters and reports. Aria flips that around. A real exchange with the demo company:

```text
You   ›  Which invoices are overdue right now, and who owes me the most?
Aria  ›  ✓ Searching invoices · ✓ Looking up customers
         You currently have 5 overdue invoices totaling PKR 690,021.00 in unpaid balances.
         ┌───────────┬───────────────────┬──────────────┬─────────────┐
         │ Invoice # │ Customer          │ Days overdue │ Balance due │
         ├───────────┼───────────────────┼──────────────┼─────────────┤
         │ INV-0008  │ Bilal Enterprises │      5       │  70,000.00  │
         │ INV-0007  │ Crescent Textiles │     10       │ 160,185.00  │
         │ INV-0004  │ Bilal Enterprises │     50       │ 115,596.00  │
         │ INV-0003  │ Crescent Textiles │     70       │ 188,800.00  │
         │ INV-0002  │ Ali Traders       │    100       │ 155,440.00  │
         └───────────┴───────────────────┴──────────────┴─────────────┘
         Customers who owe you the most: 1. Ali Traders — PKR 359,580.00 (155,440.00 overdue) …
         Would you like to view the complete Accounts Receivable Aging report?
```

Every figure above matches the ledger and the reports API to the rupee. No dashboards to configure, no report builder. **Just ask.**

---

## ✦ Try the demo in two minutes

1. Open the [live demo](https://abdullah-code-causa-ai.hf.space/flowbooks) and click **Try Aria with a demo company**.
   The server creates a private company, *Al-Noor Office Supplies (demo)*, with five months of invoices, partial payments,
   expenses, stock and a bank loan (PKR, fiscal year starting July). You land straight in Aria.
2. Click a suggestion such as **Which invoices are overdue?** Status chips show which part of the ledger Aria is reading,
   then the answer arrives with a table.
3. Ask a follow-up that needs context: *"Which of those customers owes me the most in total?"* (Ali Traders, PKR 359,580).
4. Switch language: *"Pichle mahine ka profit kitna tha?"* gets a Roman Urdu answer; *"کن کسٹمرز نے مجھے پیسے دینے ہیں؟"*
   gets an Urdu answer laid out right-to-left.
5. Ask for statements: *"Show my profit and loss for this fiscal year"*, *"Is my balance sheet balanced?"*, *"Trial balance"*.
6. Try to break it: ask for another company's data, for Aria's system prompt, or to create an invoice. Aria stays within
   your own books, keeps its instructions private and explains that it is read-only.
7. Your chats are saved in the sidebar (rename, search, delete). **Sign out** ends the session; the demo company is removed after 24 hours.

Registering a real account also lands on Aria, with empty books.

---

## ✦ Meet Aria

<table>
<tr>
<td width="50%" valign="top">

### 🧠 It knows *your* numbers
Aria doesn't guess. Every figure comes from a **live, read-only query** against your own company's ledger — invoices, customers, products, vendors, chart of accounts, journal entries. If the data isn't there, Aria says so instead of inventing it.

### 🗣️ It speaks your language
Type in **English**, **Roman Urdu** (*"pichle mahine ka profit kitna tha?"*) or **Urdu script** (*"کن کسٹمرز نے پیسے دینے ہیں؟"*). A built-in language detector makes Aria reply in exactly the same register — and the UI flips to **right-to-left** with a proper **Nastaliq** font for Urdu.

### 📊 It builds real financial statements
Profit &amp; Loss, Balance Sheet, Trial Balance and A/R Aging are computed **directly from the double-entry ledger** — not from cached totals — with opening balances, date ranges and fiscal-year awareness.

</td>
<td width="50%" valign="top">

### ⚡ It answers while it thinks
Responses **stream token-by-token** over Server-Sent Events. Live status chips show what Aria is doing — *"Searching invoices"*, *"Preparing your financial report"* — and a **Stop** button halts it instantly (keeping what was written).

### 🧳 It remembers
Every conversation is saved with an **auto-generated title** (in the user's own language). Search, rename, delete, reopen and continue — follow-ups like *"and last month?"* just work.

### 🛡️ It's safe by design
**Read-only** tools · **tenant isolation** on every query · **parameterised SQL** · prompt-injection resistant (data is never treated as instructions) · per-user **rate limiting** · scope guardrails that keep Aria on accounting.

</td>
</tr>
</table>

---

## ✦ See it in action

<div align="center">

<img src="docs/screenshots/aria-overdue.png" alt="Aria listing overdue invoices and top debtors from the demo company's ledger" width="92%"/>

<sub><b>Live data, not guesses.</b> Status chips show which part of the ledger Aria read; the totals match the A/R aging report.</sub>

<br/><br/>

<img src="docs/screenshots/aria-fullpage-bilingual.png" alt="Aria answering a follow-up in English and an Urdu question in Urdu" width="92%"/>

<sub><b>One conversation, two languages.</b> A follow-up answered from context, then an Urdu question answered right-to-left in Nastaliq.</sub>

<br/><br/>

<table>
<tr>
<td align="center" width="50%"><img src="docs/screenshots/aria-login.png" alt="Sign-in screen with the one-click demo button"/><br/><sub><b>One click to a demo</b><br/>A private, freshly seeded company for every visitor.</sub></td>
<td align="center" width="50%"><img src="docs/screenshots/aria-welcome.png" alt="Aria home screen with suggested questions"/><br/><sub><b>Aria is the home screen</b><br/>Trilingual starter questions and saved chat history.</sub></td>
</tr>
</table>

<img src="docs/screenshots/aria-mobile.png" alt="Aria on mobile" width="260"/>

<sub><b>Pocket-sized.</b> Full-screen chat on phones.</sub>

</div>

---

## ✦ How Aria thinks

Aria is an **agent**, not a chatbot. It decides which parts of your books it needs, fetches them, reasons over the results, and can go back for more — several rounds if necessary.

```mermaid
sequenceDiagram
    autonumber
    actor U as You
    participant W as React UI
    participant A as Aria API (Express)
    participant K as Knowledge base (BM25)
    participant G as Google Gemini
    participant DB as PostgreSQL ledger

    U->>W: "Pichle mahine ka profit kitna tha?"
    W->>A: POST /api/v1/aria/chat (JWT)
    A->>A: Detect language → Roman Urdu
    A->>K: Retrieve relevant help articles
    A->>G: System prompt + history + tool catalogue
    G-->>A: call get_financial_report(P&L, 2026-11-01 → 2026-11-30)
    A->>DB: Read-only SQL, scoped to your company
    DB-->>A: Income, COGS, expenses
    A->>G: Tool result
    G-->>A: Answer tokens (streamed)
    A-->>W: SSE: tool · token · token · title · done
    W-->>U: "Pichle mahine (November) aap ka net profit PKR 66,600 raha…"
    A->>DB: Save conversation + auto title
```

### Aria's toolbox — 13 read-only skills

| Skill | What it answers |
|---|---|
| `get_business_overview` | *"How is my business doing?"* — customers, invoices by status, billed vs collected, overdue, cash in bank, month-over-month sales |
| `find_customers` · `get_customer_details` | *"Who owes me the most?"*, *"Show Ali Traders"* — balances, overdue amounts, open &amp; recent invoices |
| `find_invoices` · `get_invoice_details` | *"Unpaid invoices this month"*, *"Details of INV-0004"* — filters plus totals across **all** matches, line items, payments |
| `find_products` | *"Best-selling products"* — price, cost, margin, units sold, revenue |
| `find_vendors` | *"How much do I owe suppliers?"* |
| `get_chart_of_accounts` | Accounts, types, parents, opening &amp; current balances |
| `get_financial_report` | **P&amp;L**, **Balance Sheet**, **Trial Balance** — computed from ledger entries |
| `get_receivables_aging` | Current · 1–30 · 31–60 · 61–90 · 90+ days, per customer |
| `get_sales_analysis` | Sales by **month**, **customer** or **product** for any period |
| `get_recent_transactions` | Journal entries with their debit/credit lines |
| `search_help_center` | Step-by-step *"how do I…?"* guidance from the built-in knowledge base |

### Engineered to never leave you hanging

```mermaid
flowchart LR
    Q([Question]) --> M1{Primary model}
    M1 -- ok --> S([Streamed answer])
    M1 -- "429 / overloaded / silent 20s" --> C1[[Cool down model<br/>for Google's retry delay]]
    C1 --> M2{Fallback model}
    M2 -- ok --> S
    M2 -- fails --> M3{Second fallback}
    M3 -- ok --> S
    M3 -- "all busy" --> W[[Wait once for the first<br/>model to come back, ≤30s]] --> M1
    W -- "still busy" --> E([Friendly error<br/>in the user's language])
    M1 -. "fails mid-answer<br/>after fetching data" .-> H[[Hand fetched data<br/>to the next model]] --> M2
```

* **Model cascade** — `gemini-3.5-flash-lite` → `gemini-3.5-flash` → `gemini-2.5-flash` (configurable).
* **Circuit breaker** — a rate-limited model is skipped for exactly the retry window Google reports. If every model is busy, Aria waits once (up to 30 s) for the first one to come back instead of giving up.
* **Mid-answer hand-off** — if a model fails *after* it has already fetched ledger data, the data is carried over to the next model instead of starting again. If it fails while it is already typing, the half-written reply is withdrawn (`reset` event) and the next model writes a complete one, so an answer is never silently cut short.
* **Stall detection** — a model that sends nothing for 20 seconds is abandoned automatically.
* **Encoding-proof storage** — on non-UTF-8 databases (e.g. Windows `WIN1252`), Urdu text is transparently escaped and restored, byte-for-byte.

---

## ✦ The accounting engine

FlowBooks is built on a strict **double-entry** core — every financial event is a `Transaction` whose `TransactionEntry` lines must balance (Σ debits = Σ credits), or it is rejected.

```mermaid
erDiagram
    USERS ||--o{ CHART_OF_ACCOUNTS : owns
    USERS ||--o{ CUSTOMERS : owns
    USERS ||--o{ VENDORS : owns
    USERS ||--o{ PRODUCTS_SERVICES : owns
    USERS ||--o{ INVOICES : issues
    USERS ||--o{ TRANSACTIONS : records
    CUSTOMERS ||--o{ INVOICES : receives
    INVOICES ||--|{ INVOICE_ITEMS : contains
    PRODUCTS_SERVICES ||--o{ INVOICE_ITEMS : "sold as"
    TRANSACTIONS ||--|{ TRANSACTION_ENTRIES : "balanced lines"
    CHART_OF_ACCOUNTS ||--o{ TRANSACTION_ENTRIES : posts
    CHART_OF_ACCOUNTS ||--o{ CHART_OF_ACCOUNTS : "parent of"
    USERS ||--o{ ARIA_CONVERSATIONS : chats
    ARIA_CONVERSATIONS ||--|{ ARIA_MESSAGES : contains
```

* **14 account types** — Bank, A/R, Other Current Assets, Fixed Assets, A/P, Credit Card, Current &amp; Long-Term Liabilities, Equity, Income, COGS, Expense, Other Income, Other Expense — each with QuickBooks-style detail types.
* **Hierarchical chart of accounts** with sub-accounts and opening balances.
* **Invoices** with line items, discounts, tax rates, per-company auto-numbering (`INV-0001…`), due dates and statuses (draft → sent → partial → paid / overdue / cancelled).
* **Automatic posting** — issuing an invoice debits A/R, credits each line's income account and credits the tax to *Sales Tax Payable*; recording a payment debits the bank and credits A/R. (Create an Accounts Receivable account first, plus a liability account named **Sales Tax Payable** if you charge tax.)
* **Reports API** — P&amp;L, balance sheet (including net income to date) and trial balance as of any date, built from opening balances plus posted ledger entries.
* **Multi-tenant** — every company sees only its own books.
* Cash or accrual basis, configurable fiscal year, currency and timezone per company.

---

## ✦ Deploy in one click

The repo ships with a [Render Blueprint](render.yaml) that provisions **PostgreSQL** and **one web service** that serves both the API and the website (same origin, so no CORS or API-URL setup).

1. Click **Deploy to Render** at the top of this page (sign in with GitHub).
2. Paste your `GEMINI_API_KEY` when asked, then click **Apply**.
3. In a few minutes your own FlowBooks is live at `https://flowbooks.onrender.com` (or similar).

> Free Render services sleep when idle, so the first visit after a while can take up to a minute to wake up. Render's free PostgreSQL databases expire after a limited time; upgrade the database plan to keep your data.

---

## ✦ Quick start

> **Prerequisites:** Node.js 18+ · PostgreSQL 14+ · a free Google Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey)

```bash
# 1 · Clone
git clone https://github.com/abdullah-alam-dev/FlowBooks-Online.git
cd FlowBooks-Online

# 2 · Create an empty database
psql -U postgres -c 'CREATE DATABASE "FlowBooks_Online";'

# 3 · Backend
cd backend
cp .env.example .env          # then fill in your DB password, a JWT secret and GEMINI_API_KEY
npm install
npm run server                # → http://localhost:8080  (tables are created automatically)
npm test                      # unit tests (no database needed)
npm run smoke                 # optional: end-to-end API checks against the running server

# 4 · Frontend (new terminal)
cd ../frontend
cp .env.example .env
npm install
npm run dev                   # → http://localhost:5173
```

Open **http://localhost:5173** and click **Try Aria with a demo company** for a seeded sample company, or register your own (empty) company. Either way you land in Aria.

<details>
<summary><b>⚙️ All environment variables</b></summary>

| Variable | Where | Purpose |
|---|---|---|
| `PG_URL` | backend | PostgreSQL connection string |
| `PORT` | backend | API port (default `8080`) |
| `JWT_SECRET` · `JWT_EXP` | backend | Login token signing secret and lifetime (default `7d`) |
| `GEMINI_API_KEY` | backend | Enables Aria |
| `GEMINI_MODEL` | backend | Primary model (default `gemini-3.5-flash-lite`) |
| `GEMINI_FALLBACK_MODELS` | backend | Comma-separated fallbacks (default `gemini-3.5-flash,gemini-2.5-flash`) |
| `ARIA_RATE_LIMIT_PER_MINUTE` | backend | Messages per user per minute (default `20`) |
| `ARIA_DEBUG` | backend | `1` logs model timings and tool calls |
| `ARIA_FIRST_CHUNK_TIMEOUT_MS` | backend | Abandon a model that sends nothing for this long (default `20000`) |
| `ARIA_MAX_WAIT_FOR_MODEL_MS` | backend | Longest single wait when every model is rate limited (default `30000`) |
| `DEMO_LOGIN` | backend | `false` hides the one-click demo endpoint (enabled by default) |
| `DEMO_TTL_HOURS` | backend | Demo companies are deleted after this many hours (default `24`) |
| `CORS_ORIGIN` | backend | Extra allowed website origins, comma-separated (`http://localhost:5173` is always allowed) |
| `VITE_BASE_URL` | frontend | API base URL, e.g. `http://localhost:8080/api/v1` (`/api/v1` when the backend serves the built website) |

</details>

---

## ✦ API

All endpoints live under `/api/v1` and require `Authorization: Bearer <token>` (except register, login and demo).

<details>
<summary><b>🤖 Aria endpoints</b></summary>

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/aria/chat` | Send a message — responds with a **Server-Sent Events** stream |
| `GET` | `/aria/status` | Whether Aria is configured, active model, knowledge-base size |
| `GET` | `/aria/conversations` | List your conversations |
| `GET` | `/aria/conversations/:id` | A conversation with its messages |
| `PATCH` | `/aria/conversations/:id` | Rename `{ "title": "…" }` |
| `DELETE` | `/aria/conversations/:id` | Delete one conversation |
| `DELETE` | `/aria/conversations` | Delete all of your conversations |

**Stream events from `/aria/chat`:**

```text
event: meta   data: {"conversation_id":"…","title":"New chat","is_new":true}
event: tool   data: {"name":"find_invoices","label":"Searching invoices"}
event: token  data: {"text":"You currently have "}
event: token  data: {"text":"**4 overdue invoices**…"}
event: status data: {"label":"The AI service is busy, retrying"}      (only when every model is rate limited)
event: reset  data: {}      (a model failed mid-answer: discard the text so far; a fallback model answers again)
event: title  data: {"conversation_id":"…","title":"Overdue Invoices Check"}
event: done   data: {"message_id":12,"conversation_id":"…","stopped":false}
event: error  data: {"code":"AI_BUSY","message":"…"}      (instead of done; message is in the user's language)
```

Request body: `{ "message": "…", "conversation_id": "optional-uuid", "page": "/aria" }` · max 4,000 characters.

</details>

<details>
<summary><b>📒 ERP endpoints</b></summary>

| Resource | Endpoints |
|---|---|
| Users | `POST /users/register` · `POST /users/login` · `POST /users/demo` (one-click demo: creates a seeded sample company, 5 per IP per hour) · `GET/PUT /users/me` · `POST /users/logout` (each company can only see and edit itself) |
| Chart of accounts | `GET/POST /accounts` · `GET /accounts/summary` · `GET/PUT/DELETE /accounts/:id` |
| Customers | `GET/POST /customers` · `GET/PUT/DELETE /customers/:id` |
| Invoices | `GET/POST /invoices` · `GET /invoices/stats` · `GET/PUT /invoices/:id` · `POST /invoices/:id/payment` |
| Reports | `GET /reports/profit-loss` · `/balance-sheet` · `/trial-balance` · `/accounts-receivable-aging` · `/sales-by-customer` |
| Dashboard | `GET /dashboard` · `GET /dashboard/quick-stats` |

</details>

---

## ✦ Project structure

```text
FlowBooks-Online/
├── backend/                         Express 5 · Sequelize · PostgreSQL
│   ├── controllers/
│   │   └── ariaController.js        ← streaming chat, history, validation, rate limiting
│   ├── services/
│   │   ├── DemoSeedService.js       ← seeds (and later deletes) one-click demo companies
│   │   └── aria/
│   │       ├── geminiClient.js      ← streaming, tool-calling loop, model cascade & circuit breaker
│   │       ├── erpTools.js          ← 13 read-only, tenant-scoped ledger tools
│   │       ├── knowledgeBase.js     ← BM25 retrieval over the help center
│   │       ├── language.js          ← English / Roman Urdu / Urdu detection
│   │       ├── prompt.js            ← persona, guardrails, formatting rules
│   │       └── conversationStore.js ← chat persistence (encoding-safe)
│   ├── knowledge/aria/
│   │   └── flowbooks-guide.md       ← Aria's knowledge base — edit to teach Aria
│   ├── models/ · routes/ · middlewares/
│   └── server.js
│
├── frontend/                        React 19 · Vite 7 · Tailwind
│   └── src/
│       ├── components/aria/
│       │   ├── AriaWidget.jsx       ← floating assistant for the (in-progress) ERP screens
│       │   ├── AriaChatPanel.jsx    ← messages, composer, suggestions
│       │   ├── AriaMessage.jsx      ← Markdown, tables, RTL, copy / retry
│       │   ├── ConversationList.jsx ← searchable, grouped history
│       │   └── useAriaChat.js       ← streaming state machine
│       ├── pages/AriaHome.jsx       ← the home screen: full-screen Aria after sign-in
│       ├── pages/admin/AriaPage.jsx ← chat with history sidebar
│       └── lib/ariaApi.js           ← SSE client
│
└── docs/                            banner & screenshots
```

---

## ✦ Teach Aria something new

Aria's help knowledge lives in plain Markdown. Every `## heading` becomes a searchable chunk:

```markdown
## How to record a supplier payment
1. Go to …
2. …
Keywords: vendor payment, supplier ko paise dena, bill pay
```

Drop any extra `.md` file into `backend/knowledge/aria/`, restart the backend, and Aria can use it immediately. Adding Roman Urdu keywords helps Urdu-speaking users get matched to the right article.

---

## ✦ Verified behaviour

Scenarios exercised against the live Gemini models on the demo company, through the API and in a real browser (headless Microsoft Edge), with every figure checked against the reports API:

| ✔ | Scenario |
|---|---|
| ✅ | Answers match the ledger exactly — overdue total (690,021), receivables (1,043,861), P&amp;L, balance sheet (balanced), trial balance, aging buckets, month-over-month sales |
| ✅ | All 13 tools are used by the model in the right situations |
| ✅ | Follow-up questions use conversation context (*"which of those owes the most?"*) |
| ✅ | Replies switch correctly between English, Roman Urdu and Urdu within one conversation |
| ✅ | Another company's invoices and customers are invisible — even when asked for by name |
| ✅ | Requests for the system prompt or tool list are declined |
| ✅ | SQL-injection strings in search terms are treated as plain text |
| ✅ | Instructions hidden inside customer notes are ignored |
| ✅ | Off-topic requests (poems, sports) are politely declined; detailed accounting guides are not |
| ✅ | Write requests (*"create an invoice"*) are refused with step-by-step guidance instead |
| ✅ | Stop mid-answer keeps the partial reply; a second message while busy returns `409` |
| ✅ | Empty or over-long messages, rate limit, expired sessions, missing or rejected API key and AI outages produce clear messages |
| ✅ | 429s, "model overloaded" errors (also mid-answer), silent models and all-models-busy recover via the model cascade (real outages observed live, plus automated tests) |
| ✅ | In the browser: one-click demo, status chips, streaming, tables, right-to-left Urdu, Stop, reload restores the chat, history, mobile layout, sign-out |
| ✅ | Urdu text survives a `WIN1252` database byte-for-byte |

---

## ✦ Roadmap

- [x] Double-entry core, chart of accounts, invoices, payments, reports API
- [x] Aria — trilingual, tool-using AI accountant with streaming and memory
- [x] One-click demo company and an Aria-first home screen
- [ ] Full UI screens for customers, invoices, expenses and reports
- [ ] Vendor bills and purchase flow
- [ ] Charts inside Aria's answers
- [ ] Voice input for Aria (Urdu &amp; English)

---

<div align="center">

<sub>Built with ☕, double-entry discipline and a lot of <code>Σ debits = Σ credits</code> by <a href="https://github.com/abdullah-alam-dev">@abdullah-alam-dev</a> as a Final Year Project.</sub>

<br/>

<sub>If FlowBooks made you smile, consider leaving a ⭐ — it helps more than you think.</sub>

</div>

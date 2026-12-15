<div align="center">

<img src="docs/readme/hero-flowbooks.svg" width="100%" alt="FlowBooks Online — a giant floating ledger with turning pages, golden rupees streaming upward, and Aria glowing beside trilingual question chips. Your books can talk."/>

# 📚 FlowBooks Online

### *Your books can talk. Ask them anything.*

**Meet Aria — an AI accountant who reads your live double-entry ledger and answers<br/>in English, Roman Urdu, or اردو, with figures that match the books to the rupee.**

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-18-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Gemini](https://img.shields.io/badge/Google_Gemini-AI_agent-8E75B2?logo=googlegemini&logoColor=white)](https://ai.google.dev/)
[![CI](https://github.com/abdullah-alam-dev/FlowBooks-Online/actions/workflows/ci.yml/badge.svg)](https://github.com/abdullah-alam-dev/FlowBooks-Online/actions/workflows/ci.yml)

| 🗣️ 3 languages | 🛠️ 13 read-only tools | 📒 Double-entry core | ✅ 82 backend tests | ⚡ Token streaming |
|:---:|:---:|:---:|:---:|:---:|
| English · Roman Urdu · اردو (RTL) | Aria reads, never writes | Σ debits = Σ credits, enforced | `node --test`, no DB needed | Server-Sent Events, live status chips |

## [▶ Talk to Aria live — one click, no sign-up](https://abdullah-code-causa-ai.hf.space/flowbooks)

[**Your first 60 seconds**](#-your-first-60-seconds) · [**Meet Aria**](#-meet-aria) · [**How Aria thinks**](#-how-aria-thinks) · [**The accounting engine**](#-the-accounting-engine) · [**The proof**](#-the-proof) · [**Quick start**](#-quick-start) · [**API**](#-api) · [**Architecture map**](#-architecture-map)

<sub>Click **Try Aria with a demo company** and you get your own private sample company — five months of invoices, payments, stock and a bank loan — deleted after 24 hours.</sub>

<br/>

<img src="docs/screenshots/aria-overdue.png" alt="Aria listing overdue invoices and top debtors from the demo company's ledger" width="92%"/>

<sub><i>Live data, not guesses. Status chips show which part of the ledger Aria read; the totals match the A/R aging report.</i></sub>

</div>

<img src="docs/readme/divider.svg" width="100%" alt=""/>

## ✨ Your first 60 seconds

Accounting software is full of answers, buried under menus, filters, and reports. Aria flips that around. A real exchange with the demo company:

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

Every figure matches the ledger and the reports API to the rupee. No dashboards to configure, no report builder. **Just ask.**

1. Open the [live demo](https://abdullah-code-causa-ai.hf.space/flowbooks), click **Try Aria with a demo company** — you land straight in Aria with a seeded company (*Al-Noor Office Supplies (demo)*, PKR, fiscal year starting July).
2. Click a suggestion like **Which invoices are overdue?** and watch the status chips show which part of the ledger Aria is reading.
3. Follow up with context: *"Which of those customers owes me the most in total?"* (Ali Traders, PKR 359,580).
4. Switch language mid-conversation: *"Pichle mahine ka profit kitna tha?"* → Roman Urdu answer. *"کن کسٹمرز نے مجھے پیسے دینے ہیں؟"* → Urdu, right-to-left, Nastaliq.
5. Ask for statements: *"Show my profit and loss for this fiscal year"*, *"Is my balance sheet balanced?"*, *"Trial balance"*.
6. Try to break it: ask for another company's data, Aria's system prompt, or to create an invoice. Aria stays inside your books, keeps its instructions private, and explains that it is read-only.
7. Chats are saved in the sidebar (rename, search, delete). **Sign out** ends the session; the demo company is removed after 24 hours. Registering a real account also lands on Aria, with empty books.

<div align="center">

<img src="docs/readme/living-books.svg" width="100%" alt="Animated living ledger — invoices, customers and profit flow into the double-entry book, the Dr/Cr beam balances, and Aria answers in English, Roman Urdu and Urdu"/>

<sub><i>The living ledger: your business flows in, debits meet credits, Aria answers — in whichever language you asked.</i></sub>

</div>

---

## 🌟 Meet Aria

<table>
<tr>
<td width="50%" valign="top">

### 🧠 She knows *your* numbers
Aria doesn't guess. Every figure comes from a **live, read-only query** against your own company's ledger — invoices, customers, products, vendors, chart of accounts, journal entries. If the data isn't there, she says so instead of inventing it.

### 🗣️ She speaks your language
Type in **English**, **Roman Urdu** (*"pichle mahine ka profit kitna tha?"*) or **Urdu script** (*"کن کسٹمرز نے پیسے دینے ہیں؟"*). A built-in language detector makes Aria reply in exactly the same register — and the UI flips to **right-to-left** with a proper **Nastaliq** font for Urdu.

### 📊 She builds real financial statements
Profit & Loss, Balance Sheet, Trial Balance and A/R Aging are computed **directly from the double-entry ledger** — not from cached totals — with opening balances, date ranges and fiscal-year awareness.

</td>
<td width="50%" valign="top">

### ⚡ She answers while she thinks
Responses **stream token-by-token** over Server-Sent Events. Live status chips show what Aria is doing — *"Searching invoices"*, *"Preparing your financial report"* — and a **Stop** button halts it instantly, keeping what was written.

### 🧳 She remembers
Every conversation is saved with an **auto-generated title** in the user's own language. Search, rename, delete, reopen, continue — follow-ups like *"and last month?"* just work.

### 🛡️ She's safe by design
**Read-only** tools · **tenant isolation** on every query · **parameterised SQL** · prompt-injection resistant (data is never treated as instructions) · per-user **rate limiting** · scope guardrails that keep Aria on accounting.

</td>
</tr>
</table>

<div align="center">

<img src="docs/screenshots/aria-fullpage-bilingual.png" alt="Aria answering a follow-up in English and an Urdu question in Urdu" width="92%"/>

<sub><b>One conversation, two languages.</b> A follow-up answered from context, then an Urdu question answered right-to-left in Nastaliq.</sub>

<br/><br/>

### 🖼️ Gallery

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

## 🧠 How Aria thinks

Aria is an **agent**, not a chatbot. She decides which parts of your books she needs, fetches them, reasons over the results, and can go back for more — several rounds if necessary.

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
| `find_customers` · `get_customer_details` | *"Who owes me the most?"*, *"Show Ali Traders"* — balances, overdue amounts, open & recent invoices |
| `find_invoices` · `get_invoice_details` | *"Unpaid invoices this month"*, *"Details of INV-0004"* — filters plus totals across **all** matches, line items, payments |
| `find_products` | *"Best-selling products"* — price, cost, margin, units sold, revenue |
| `find_vendors` | *"How much do I owe suppliers?"* |
| `get_chart_of_accounts` | Accounts, types, parents, opening & current balances |
| `get_financial_report` | **P&L**, **Balance Sheet**, **Trial Balance** — computed from ledger entries |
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

- **Model cascade** — `gemini-3.5-flash-lite` → `gemini-3.5-flash` → `gemini-2.5-flash` (configurable).
- **Circuit breaker** — a rate-limited model is skipped for exactly the retry window Google reports. If every model is busy, Aria waits once (up to 30 s) for the first to return instead of giving up.
- **Mid-answer hand-off** — if a model fails *after* fetching ledger data, the data carries over to the next model. If it fails while typing, the half-written reply is withdrawn (`reset` event) and a fallback writes a complete one — an answer is never silently cut short.
- **Stall detection** — a model silent for 20 seconds is abandoned automatically.
- **Encoding-proof storage** — on non-UTF-8 databases (e.g. Windows `WIN1252`), Urdu text is transparently escaped and restored, byte-for-byte.

---

## 📒 The accounting engine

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

- **14 account types** — Bank, A/R, Other Current Assets, Fixed Assets, A/P, Credit Card, Current & Long-Term Liabilities, Equity, Income, COGS, Expense, Other Income, Other Expense — each with QuickBooks-style detail types.
- **Hierarchical chart of accounts** with sub-accounts and opening balances.
- **Invoices** with line items, discounts, tax rates, per-company auto-numbering (`INV-0001…`), due dates and statuses (draft → sent → partial → paid / overdue / cancelled).
- **Automatic posting** — issuing an invoice debits A/R, credits each line's income account and credits tax to *Sales Tax Payable*; recording a payment debits the bank and credits A/R. (Create an Accounts Receivable account first, plus a liability account named **Sales Tax Payable** if you charge tax.)
- **Reports API** — P&L, balance sheet (including net income to date) and trial balance as of any date, from opening balances plus posted ledger entries.
- **Multi-tenant** — every company sees only its own books. Cash or accrual basis, configurable fiscal year, currency and timezone per company.

---

## ✅ The proof

<div align="center">

<img src="docs/readme/proof-strip.svg" width="100%" alt="Proof strip — 3 languages, 13 read-only tools, 82 backend tests, double-entry core, token streaming"/>

</div>

**82 backend tests** (`node --test`, no database needed) cover Aria's Gemini loop, language detection, stall handling, double-entry rules, invoice creation and maths, registration validation, and reporting. CI runs on every push to `main` and on pull requests.

Scenarios exercised against the live Gemini models on the demo company, through the API and in a real browser (headless Microsoft Edge), every figure checked against the reports API:

| ✔ | Scenario |
|---|---|
| ✅ | Answers match the ledger exactly — overdue total (690,021), receivables (1,043,861), P&L, balance sheet (balanced), trial balance, aging buckets, month-over-month sales |
| ✅ | All 13 tools used by the model in the right situations |
| ✅ | Follow-ups use conversation context (*"which of those owes the most?"*) |
| ✅ | Replies switch correctly between English, Roman Urdu and Urdu within one conversation |
| ✅ | Another company's invoices and customers are invisible — even when asked for by name |
| ✅ | Requests for the system prompt or tool list are declined |
| ✅ | SQL-injection strings in search terms are treated as plain text |
| ✅ | Instructions hidden inside customer notes are ignored |
| ✅ | Off-topic requests (poems, sports) politely declined; detailed accounting guides are not |
| ✅ | Write requests (*"create an invoice"*) refused with step-by-step guidance instead |
| ✅ | Stop mid-answer keeps the partial reply; a second message while busy returns `409` |
| ✅ | Empty/over-long messages, rate limit, expired sessions, missing/rejected API key and AI outages produce clear messages |
| ✅ | 429s, "model overloaded" (also mid-answer), silent models and all-models-busy recover via the cascade (real outages observed live, plus automated tests) |
| ✅ | In the browser: one-click demo, status chips, streaming, tables, right-to-left Urdu, Stop, reload restores the chat, history, mobile layout, sign-out |
| ✅ | Urdu text survives a `WIN1252` database byte-for-byte |

<img src="docs/readme/divider.svg" width="100%" alt=""/>

## 🚀 Quick start

> **Prerequisites:** Node.js 20.19+ · PostgreSQL 14+ · a free Google Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey)

```bash
git clone https://github.com/abdullah-alam-dev/FlowBooks-Online.git
cd FlowBooks-Online
psql -U postgres -c 'CREATE DATABASE "FlowBooks_Online";'

# Backend
cd backend
cp .env.example .env          # DB password, a JWT secret, GEMINI_API_KEY
npm install
npm run server                # → http://localhost:8080 (tables auto-created)
npm test                      # 82 unit tests, no database needed
npm run smoke                 # optional end-to-end API checks

# Frontend (new terminal)
cd ../frontend
cp .env.example .env
npm install
npm run dev                   # → http://localhost:5173
```

Open **http://localhost:5173**, click **Try Aria with a demo company**, or register your own company. Either way you land in Aria.

**Deploy in one click:** the repo ships a [Render Blueprint](render.yaml) provisioning PostgreSQL plus one web service serving API and website same-origin. Click deploy, paste `GEMINI_API_KEY`, Apply. Free Render services sleep when idle (first visit can take up to a minute) and free PostgreSQL expires after a limited time — upgrade the database plan to keep data.

<a href="https://render.com/deploy?repo=https://github.com/abdullah-alam-dev/FlowBooks-Online"><img src="https://render.com/images/deploy-to-render-button.svg" alt="Deploy to Render" height="36"/></a>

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
| `ARIA_FIRST_CHUNK_TIMEOUT_MS` | backend | Abandon a silent model after this long (default `20000`) |
| `ARIA_MAX_WAIT_FOR_MODEL_MS` | backend | Longest single wait when every model is rate limited (default `30000`) |
| `DEMO_LOGIN` | backend | `false` hides the one-click demo endpoint (enabled by default) |
| `DEMO_TTL_HOURS` | backend | Demo companies deleted after this many hours (default `24`) |
| `CORS_ORIGIN` | backend | Extra allowed origins, comma-separated (`http://localhost:5173` always allowed) |
| `VITE_BASE_URL` | frontend | API base URL, e.g. `http://localhost:8080/api/v1` |

</details>

### Teach Aria something new

Aria's help knowledge is plain Markdown — every `## heading` becomes a searchable chunk:

```markdown
## How to record a supplier payment
1. Go to …
2. …
Keywords: vendor payment, supplier ko paise dena, bill pay
```

Drop any extra `.md` file into `backend/knowledge/aria/`, restart, and Aria can use it immediately. Roman Urdu keywords help Urdu-speaking users match the right article.

---

## 🔌 API

All endpoints live under `/api/v1` and require `Authorization: Bearer <token>` (except register, login and demo).

<details>
<summary><b>🤖 Aria endpoints</b></summary>

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/aria/chat` | Send a message — **Server-Sent Events** stream |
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
event: reset  data: {}      (a model failed mid-answer: discard text so far; a fallback answers again)
event: title  data: {"conversation_id":"…","title":"Overdue Invoices Check"}
event: done   data: {"message_id":12,"conversation_id":"…","stopped":false}
event: error  data: {"code":"AI_BUSY","message":"…"}      (instead of done; in the user's language)
```

Request body: `{ "message": "…", "conversation_id": "optional-uuid", "page": "/aria" }` · max 4,000 characters.

</details>

<details>
<summary><b>📒 ERP endpoints</b></summary>

| Resource | Endpoints |
|---|---|
| Users | `POST /users/register` · `POST /users/login` · `POST /users/demo` (one-click demo, 5 per IP per hour) · `GET/PUT /users/me` · `POST /users/logout` |
| Chart of accounts | `GET/POST /accounts` · `GET /accounts/summary` · `GET/PUT/DELETE /accounts/:id` |
| Customers | `GET/POST /customers` · `GET/PUT/DELETE /customers/:id` |
| Invoices | `GET/POST /invoices` · `GET /invoices/stats` · `GET/PUT /invoices/:id` · `POST /invoices/:id/payment` |
| Reports | `GET /reports/profit-loss` · `/balance-sheet` · `/trial-balance` · `/accounts-receivable-aging` · `/sales-by-customer` |
| Dashboard | `GET /dashboard` · `GET /dashboard/quick-stats` |

</details>

---

## 🗂️ Architecture map

```text
FlowBooks-Online/
├── backend/                         Express 5 · Sequelize · PostgreSQL
│   ├── controllers/
│   │   └── ariaController.js        ← streaming chat, history, validation, rate limiting
│   ├── services/
│   │   ├── DemoSeedService.js       ← seeds (and later deletes) one-click demo companies
│   │   └── aria/
│   │       ├── geminiClient.js      ← streaming, tool loop, model cascade & circuit breaker
│   │       ├── erpTools.js          ← 13 read-only, tenant-scoped ledger tools
│   │       ├── knowledgeBase.js     ← BM25 retrieval over the help center
│   │       ├── language.js          ← English / Roman Urdu / Urdu detection
│   │       ├── prompt.js            ← persona, guardrails, formatting rules
│   │       └── conversationStore.js ← chat persistence (encoding-safe)
│   ├── knowledge/aria/
│   │   └── flowbooks-guide.md       ← Aria's knowledge base — edit to teach Aria
│   ├── models/ · routes/ · middlewares/
│   └── server.js
├── frontend/                        React 19 · Vite 7 · Tailwind
│   └── src/
│       ├── components/aria/         ← chat panel, messages (Markdown/RTL), history, streaming hook
│       ├── pages/AriaHome.jsx       ← full-screen Aria after sign-in
│       └── lib/ariaApi.js           ← SSE client
└── docs/                            banner & screenshots
```

---

<img src="docs/readme/divider.svg" width="100%" alt=""/>

## ⚠️ Honest limitations

- **Aria needs a Gemini API key** and network access; without one the ERP still runs, but Aria cannot answer. Free-tier quotas apply — the model cascade and circuit breaker soften, not eliminate, rate limits.
- **Read-only by design** — Aria cannot create invoices, record payments, or edit anything. She explains how; you (or the UI) do it.
- **Full UI screens are still growing** — Aria is the home screen today; dedicated customers/invoices/expenses/reports screens are on the roadmap below.
- **Demo companies are ephemeral** — deleted after 24 hours; free Render PostgreSQL also expires after a limited time.
- **Figures are only as good as the books** — Aria reads your live ledger exactly; unrecorded cash sales stay invisible to her.
- **No license file** — default copyright applies; ask before reusing commercially.

---

## 🗺️ Roadmap

- [x] Double-entry core, chart of accounts, invoices, payments, reports API
- [x] Aria — trilingual, tool-using AI accountant with streaming and memory
- [x] One-click demo company and an Aria-first home screen
- [ ] Full UI screens for customers, invoices, expenses and reports
- [ ] Vendor bills and purchase flow
- [ ] Charts inside Aria's answers
- [ ] Voice input for Aria (Urdu & English)

---

<div align="center">

### *Σ debits = Σ credits. And now, your ledger answers back.*

**[▶ Talk to Aria](https://abdullah-code-causa-ai.hf.space/flowbooks)** · Built by [Abdullah Alam](https://github.com/abdullah-alam-dev) as a Final Year Project

<sub>If FlowBooks made you smile, consider leaving a ⭐ — it helps more than you think.</sub>

</div>

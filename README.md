# Career Pivot Coach v3

An enterprise-grade, full-stack career transition platform built with **React + Vite + Tailwind CSS v4**, **Node.js + Express 5**, **MongoDB Atlas (Mongoose)**, **Firebase Authentication**, and a resilient **multi-provider Cloud AI + RAG** backbone.

---

## Key Capabilities

| Area | Route | Highlights |
|---|---|---|
| **Dashboard Command Center** | `/dashboard` | Live pipeline readiness tracker, silent background refresh (zero flicker), animated KPIs |
| **Candidate Profile & Switcher** | `/profile` | Multi-target pivot switcher, experience, declared skills, social/portfolio links |
| **Resume Intelligence** | `/resume` | In-memory PDF/TXT parsing with zero public disk storage of raw binaries |
| **2-Step ATS Resume Optimizer** | `/ats` | Step 1 RAG keyword audit → Step 2 approval-only tailoring (locks Contact, Education, Headings, Job Titles, Dates; zero `[X%]` placeholders in exports; non-clipped PDF 1.4 & OOXML DOCX) |
| **Skill Gap Analysis** | `/analysis` | Weighted Readiness Score, Demonstrated / Partial / Missing Evidence breakdown, JD Red-Flag Reality Check, optional AI contextual insights |
| **Learning Roadmap & Proof-of-Work** | `/roadmap` | Prioritized weekly milestones, curated official docs, portfolio blueprints, and Proof-of-Work link submissions |
| **DSA & Top 250 Question Bank** | `/dsa` | 250 curated questions across 10 tracks, Starter Cheat Sheets, formatted multi-line code blocks with **Copy Code**, direct **LeetCode** problem links (all 85 DSA items), targeted **YouTube** tutorial links, spaced-repetition queue, and optional AI code review |
| **Brain-Break Mini-Games** | `/games` | 5 games with high-score/streak persistence: **Code Snake** (offline arcade with Arrow/WASD + mobile D-pad), **Pattern Match**, **Complexity Sprint**, **Bug Hunt**, and **Tech Memory Flip** (Fisher-Yates non-repeating pools + optional **Fresh AI Rounds**) |
| **Interview Tips & Outreach** | `/tips` | Field-specific interview playbooks + grounded cover letter, LinkedIn DM, and cold email drafting |
| **Mock Interview Studio** | `/interviews` | Multi-select tech stack chips + custom stack input, Seniority selector (`junior` / `mid` / `senior` / `staff`), non-repeating session history, anti-buzzword rubric & semantic LLM grading, and adaptive follow-up questions |
| **Job Application Tracker** | `/tracker` | Opportunity pipeline (`Saved → Applied → Interview → Offer → Rejected`) linked to tailored ATS resumes |
| **Before / After Proof Analytics** | `/analytics` | Measured baseline-vs-latest lifts for ATS scores, Skill Gap Readiness, Mock Interviews, DSA solved count, and application funnel |
| **Site-Aware RAG AI Assistant** | Floating widget | Available on every workspace page; retrieves relevant site docs + UID-scoped live user progress with clickable in-app navigation buttons, privacy toggle, and offline FAQ fallback |
| **Settings & Theme** | `/settings` | Light / Dark / System mode, email verification status, and PWA / IndexedDB auto-sync |

---

## Architecture & Tech Stack

- **Frontend:** React 19, Vite 8, Tailwind CSS v4 (class-based Light/Dark/System), Lucide Icons, React Router (`React.lazy` code splitting across all routes), Offline PWA + IndexedDB mutation sync queue (`frontend/src/offline/syncQueue.js`).
- **Backend:** Node.js + Express 5 (ES modules), Helmet, CORS, rate limiting (`/api/health` skipped), Zod v4 request validation, Multer memory storage, `pdf-parse`, custom PDF 1.4 & OOXML DOCX exporters (`backend/src/services/resume/exporter.js`).
- **Database & Auth:** MongoDB Atlas (Mongoose) + Firebase Auth / Firebase Admin SDK (`authenticate`, `requireVerifiedEmail`, `requireOwnership`).
- **Cloud AI & RAG (`backend/src/services/ai/`):**
  - **Task-tiered routing** (`heavy` vs `fast`) with automatic fallback chain: **Google Gemini** (verified via `/v1beta/models`) → **Groq** (`llama-3.3-70b-versatile`) → **OpenRouter** (`:free`) → **OpenAI-compatible** → deterministic local fallback.
  - **RAG Engine (`ragEngine.js`):** Gemini `text-embedding-004` embeddings + SHA-256 hash caching + cosine similarity, with automatic deterministic TF-IDF fallback when offline or unconfigured.
  - **Privacy:** Explicit consent toggles + PII redaction (`redactPersonalInformation`) before external AI calls. Zero secrets exposed in `/api/health`.

---

## Project Structure

```text
career-pivot-coach/
├── frontend/
│   ├── src/
│   │   ├── api/                # Axios client + Firebase ID token interceptor
│   │   ├── components/
│   │   │   ├── chat/           # Floating SiteAssistantWidget
│   │   │   ├── games/          # Code Snake + 4 Fisher-Yates quiz games + shuffle.js
│   │   │   ├── questions/      # SolutionCodeBlock (pre/code + Copy Code)
│   │   │   └── UI.jsx          # Light/Dark primitives + AnimatedNumber
│   │   ├── data/questionBank/  # 250 questions + links.js (LeetCode & YouTube)
│   │   ├── layout/             # AppShell, IconRail, PipelineSidebar
│   │   ├── offline/            # IndexedDB syncQueue
│   │   └── pages/              # 16 lazy-loaded routes
└── backend/
    ├── src/
    │   ├── controllers/        # HTTP controllers with Zod v4 validation
    │   ├── middleware/         # Firebase auth, email verification, ownership, errors
    │   ├── models/             # Mongoose schemas
    │   ├── routes/             # /api/{candidates,analysis,roadmaps,interviews,ats,practice,tracker,chat}
    │   └── services/
    │       ├── ai/             # provider.js, ragEngine.js, siteKnowledge.js, chatService.js, interviewEngine.js
    │       └── resume/         # rewriter.js, atsScorer.js, exporter.js
    ├── test-phase1-ai-rag.mjs
    ├── test-phase3-ats.mjs
    ├── test-phase4-questionbank.mjs
    ├── test-phase5-interviews-games.mjs
    ├── test-phase6-chatbot.mjs
    ├── test-firebase-auth.mjs
    └── test-e2e-workflow.mjs
```

---

## Getting Started

### Prerequisites
- Node.js >= 18
- MongoDB Atlas (or local MongoDB >= 6)
- Firebase project (Web App config + Admin Service Account)

### Environment Variables
Copy `.env.example` to `.env` in both `backend/` and `frontend/`:
- **Required backend:** `MONGODB_URI`, Firebase Admin credentials, `GEMINI_API_KEY` (optional for local deterministic mode)
- **Optional cloud AI fallbacks (`backend/.env`):** `GROQ_API_KEY`, `GROQ_MODEL`, `OPENROUTER_API_KEY`, `OPENROUTER_MODEL`, `OPENAI_API_KEY`
- **Frontend (`frontend/.env`):** `VITE_FIREBASE_*` keys and optional `VITE_API_URL` (defaults to `/api` Vite proxy)

### Run Locally

```bash
# Backend (port 5000)
cd backend
npm install
npm run dev

# Frontend (Vite dev server)
cd frontend
npm install
npm run dev
```

---

## Verification Suites

Run all automated checks from the repository root:

```bash
# Feature verification suites (run cleanly offline/in sandbox)
node backend/test-phase1-ai-rag.mjs
node backend/test-phase3-ats.mjs
node backend/test-phase4-questionbank.mjs
node backend/test-phase5-interviews-games.mjs
node backend/test-phase6-chatbot.mjs

# Frontend production build & ESLint (0 errors, 0 warnings)
cd frontend
npm run build
npm run lint

# Live Backend Auth & E2E Workflow tests (requires MongoDB Atlas & Firebase access)
cd ../backend
npm test
```

---

## License

MIT

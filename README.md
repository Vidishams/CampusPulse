# CampusPulse AI

An AI-powered campus communication platform: faculty post notices (as a file
or plain text), the backend OCRs + summarizes + categorizes them, and
eligible students get them in a personalized feed with a real-time
notification the moment they're posted.

This is a **working, runnable core** of the full spec — read
"[What's built vs. what's next](#whats-built-vs-whats-next)" before you
present this anywhere, so you know exactly what you can speak to.

---

## Architecture

```
Frontend (React + Vite)  <-->  Backend (FastAPI)  <-->  MongoDB Atlas
        |                            |
        |                    Socket.IO (real-time)
        |                            |
        +---- REST (fetch) ---------+
                                     |
                          Hugging Face / Tesseract (AI)
```

- **Frontend**: React 18, React Router, plain CSS (design tokens in
  `styles/global.css`), Fetch API only, `socket.io-client` for the live
  notification bell.
- **Backend**: FastAPI, organized as `routes/` (HTTP handlers) →
  `services`-style logic inline in routes for CRUD, `ai/` (OCR,
  summarization, categorization — kept as separate importable functions so
  they're independently testable), `auth/` (JWT + role guards),
  `database/` (Motor async Mongo client), `socket/` (Socket.IO room
  manager).
- **Why this split**: routes stay thin (parse request → call a
  service/AI function → shape response), so the AI pipeline can be unit
  tested without spinning up the whole API, and swapped (e.g. lightweight
  extractive summarizer → real HF model) without touching routes.

### Key design decisions (useful for interviews)

- **JWT payload carries `role`**, so role-based route guards
  (`require_role("faculty", "admin")`) never need a DB round-trip just to
  check permissions.
- **AI Assistant is retrieval-first, not a free LLM call**: it classifies
  intent by keyword, queries MongoDB, and templates the answer from real
  documents. This guarantees it can't invent an exam date that doesn't
  exist — a stricter and cheaper approach than routing every question
  through a generative model, appropriate for the "answer only from DB
  data" requirement.
- **Summarization/categorization run in a lightweight mode by default**
  (`AI_LIGHTWEIGHT_MODE=true`): keyword scoring + extractive summarization,
  zero model download. Flip to `false` once you're ready to pull down the
  ~1.6GB `distilbart-cnn` / `bart-large-mnli` models — the interface
  (`summarize(text)`, `categorize(text)`) doesn't change either way.
- **Real-time notifications use Socket.IO rooms keyed by user ID**, not a
  broadcast-and-filter-on-client approach — the server only ever sends a
  notification to the students it's actually for.
- **Personalized feed matching happens in the Mongo query itself**
  (`department == mine OR null`, `semester == mine OR null`) rather than
  fetching everything and filtering in Python, so it scales as notices grow.

---

## What's built vs. what's next

**Fully working end-to-end:**
JWT auth (register/login, 3 roles) · notice CRUD + personalized feed ·
faculty file upload → OCR → AI category/summary/field extraction →
real-time fan-out notification · natural-language search · bookmarks ·
notifications · AI assistant (retrieval-based) · events + a simple
content-based recommender · placement portal · club creation/joining ·
profile management · admin analytics (counts, dept activity, top
notices) · faculty per-notice reach/read % analytics.

**Stubbed or simplified, called out in code comments where relevant:**
- Faculty-post **approval workflow** (spec says admin approves faculty
  posts) — not wired up; currently faculty posts go live immediately.
  Add an `approved: bool` field to Notices + an admin approval route.
- **Dark mode toggle** — tokens are already isolated in `global.css`
  custom properties, so a light-theme variable set + a toggle is a small
  addition, not currently built.
- **Charts** on the admin dashboard are plain numbers/tables; `recharts`
  is already a dependency if you want to visualize them.
- The recommendation engine is content-based (tag/department overlap),
  not collaborative filtering — there isn't "previously attended events"
  data to train on yet.
- No automated test suite (Phase 11) or CI/CD deploy pipeline (Phase 12)
  is included.

**Not included at all (infrastructure you provide):**
A live MongoDB Atlas cluster, a Hugging Face model download/cache, and
deployment to Vercel/Render. All three are one-time setup steps outlined
below — the code is already written against them.

---

## Setup

### 1. MongoDB Atlas
Create a free cluster at mongodb.com/atlas, add a database user, allow
your IP (or `0.0.0.0/0` for dev), and copy the connection string.

### 2. Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env            # fill in MONGO_URI and JWT_SECRET
```
Tesseract OCR must also be installed on your system (not a pip package):
- macOS: `brew install tesseract`
- Ubuntu/Debian: `sudo apt install tesseract-ocr`
- Windows: installer at https://github.com/UB-Mannheim/tesseract/wiki

Run it:
```bash
uvicorn main:app --reload --port 8000
```
API docs (auto-generated by FastAPI) at `http://localhost:8000/docs`.

### 3. Frontend
```bash
cd frontend
npm install
cp .env.example .env            # confirm VITE_API_URL points at your backend
npm run dev
```
Opens at `http://localhost:5173`.

### 4. Try it
Register a **faculty** account, upload a notice (any PDF/image with some
text), then register a **student** account in the same department —
you'll see it land in the feed and get a real-time notification, since
the app is running in two tabs.

---

## Deployment (when you're ready)

- **Frontend → Vercel**: connect the repo, set root directory to
  `frontend`, add `VITE_API_URL` as an environment variable pointing at
  your Render backend URL.
- **Backend → Render**: new Web Service, root directory `backend`, build
  command `pip install -r requirements.txt`, start command
  `uvicorn main:app --host 0.0.0.0 --port $PORT`. Add all `.env` vars in
  Render's dashboard, and set `CORS_ORIGINS` to your Vercel URL.
- **Database**: already on Atlas from setup step 1.

---

## Folder structure

```
backend/
  routes/        one file per resource (auth, notices, events, ...)
  models/        Pydantic request/response schemas
  auth/          JWT + password hashing + role-guard dependencies
  ai/            OCR, summarizer, categorizer — pure functions, no FastAPI imports
  database/      Motor client + collection handles + index setup
  socket/        Socket.IO server + room-based notify helpers
  utils/         Mongo ObjectId <-> string helpers
  main.py        app assembly, CORS, router registration

frontend/src/
  pages/         one component per route
  components/    AppShell (sidebar/topbar), NoticeCard, PulseLine (brand motif)
  hooks/         useAuth (JWT session), useRealtimeNotifications (socket)
  services/      api.js — single fetch wrapper for the whole app
  styles/        global.css — all design tokens live here
```

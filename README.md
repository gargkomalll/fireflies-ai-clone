# Fireflies.ai Clone — Meeting Notes & Transcription Platform

A full-stack SaaS meeting intelligence workspace inspired by **Fireflies.ai**, built with **Next.js (App Router, TypeScript, Tailwind CSS)** and **FastAPI + SQLAlchemy + SQLite**.

---

## Core & Bonus Features

- **Meetings Library (`/`)**
  - Real-time DB-computed stat cards (Total Meetings, Total Recording Hours, Unique Participants, 7-Day Activity & Open Action Items).
  - Backend-powered search (meeting title, description, participant name), filters (participant, date range, source type, tag), sorting (`newest`, `oldest`, `duration_desc`, `title_asc`), and pagination.
  - Inline three-dot menu (`Open Detail`, `Edit Metadata`, `Export Markdown`, `Delete`) with confirmation modal.
- **Meeting Detail Workspace (`/meetings/[id]`)**
  - Split-panel layout on desktop (synced player + transcript on left; Summary / Action Items / Ask AI / Notes on right) and clean stacked tabs on mobile/tablet.
  - Inline editable meeting title, participant pills, interactive tag assignment, and header export menu (`.md`, `.txt`, Print/PDF).
- **Synced Simulated Audio Player & Interactive Transcript**
  - Play/Pause, ±10s skip, interactive seek slider, and variable speed (`0.5x`–`2x`) driven by a single `useMeetingPlayer` source of truth.
  - Clicking any transcript line or summary chapter seeks the player; playback highlights and auto-scrolls the active transcript segment into view (with an `Auto-scroll: On/Off` toggle).
  - In-transcript search with highlighted matches, `n of N` counter, Next/Prev jump navigation, and speaker filter.
- **AI Summary & Chapters**
  - Meeting Overview, Key Takeaways, Topics Discussed, Decisions Made, and clickable Timestamped Chapters.
  - Seeded summaries plus deterministic transcript extraction fallback for newly created/uploaded meetings (upgrades automatically if `GEMINI_API_KEY` is configured).
- **Action Items Manager**
  - Create, edit, delete, filter (`All`, `Pending`, `In Progress`, `Completed`), cycle status, and assign priority/owner/due dates—all persisted in SQLite.
- **Meeting CRUD & Transcript Upload**
  - Upload `.txt`, `.vtt` (WebVTT), or `.json` files (validated client & server-side up to 5 MB) with speaker/timestamp parsing.
  - Create meetings manually via validated form, edit metadata, and cascade-delete with confirmation dialog and toast feedback.
- **Bonus Capabilities**
  - Global workspace search (`⌘K` / `Ctrl+K` modal + `/search` page) jumping directly to matching transcript timestamps.
  - Markdown & plain-text exports + Print/PDF support.
  - Timestamped quote highlights & comments.
  - Meeting tags & tag filtering.
  - AskFred AI Q&A chat grounded in transcript citations (local keyword retrieval fallback + optional LLM).
  - Light & Dark mode toggle persisted in `localStorage`.

---

## Tech Stack & Architecture

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, `lucide-react`
- **Backend:** Python 3.13, FastAPI, Pydantic v2, SQLAlchemy 2.0 ORM
- **Database:** SQLite with `PRAGMA foreign_keys=ON` for cascade integrity

```text
fireflies-ai-clone/
├── frontend/
│   ├── app/                  # App Router pages (/, /meetings/[id], /search, Coming Soon routes)
│   ├── components/
│   │   ├── detail/           # AudioPlayer, TranscriptPanel, SummarySection, ActionItemsSection, AskAIPanel, CommentsPanel
│   │   ├── layout/           # AppShell, Sidebar, Header, GlobalSearchModal, ComingSoonPage
│   │   ├── meetings/         # MeetingsLibrary, MeetingRow, MeetingFormModal, UploadTranscriptModal
│   │   └── ui/               # Modal, ConfirmDialog, Tabs, SearchBar, EmptyState, Skeleton
│   ├── hooks/                # useMeetingPlayer, useToast, useTheme
│   ├── lib/                  # Typed API client (api.ts) & formatters (format.ts)
│   ├── types/                # Shared TypeScript interfaces
│   └── .env.example
├── backend/
│   ├── app/
│   │   ├── models/           # SQLAlchemy relational models
│   │   ├── schemas/          # Pydantic request/response schemas
│   │   ├── routes/           # FastAPI endpoints (meetings, action_items, participants/search)
│   │   ├── services/         # Meeting persistence & summary/AskAI services
│   │   ├── utils/            # .txt / .vtt / .json transcript parsers
│   │   ├── config.py
│   │   ├── database.py
│   │   └── main.py
│   ├── tests/                # Pytest integration suite
│   ├── seed.py               # Idempotent 8-meeting seed script
│   ├── requirements.txt
│   └── .env.example
├── render.yaml               # Render deployment blueprint with persistent SQLite disk
├── DECISIONS.md              # Architecture & engineering trade-off rationale
└── README.md
```

---

## Database Schema

```mermaid
erDiagram
    MEETINGS ||--o{ MEETING_PARTICIPANTS : has
    PARTICIPANTS ||--o{ MEETING_PARTICIPANTS : joins
    MEETINGS ||--o{ TRANSCRIPT_SEGMENTS : contains
    PARTICIPANTS ||--o{ TRANSCRIPT_SEGMENTS : speaks
    MEETINGS ||--|| MEETING_SUMMARIES : summarizes
    MEETINGS ||--o{ ACTION_ITEMS : tracks
    PARTICIPANTS ||--o{ ACTION_ITEMS : assigned_to
    MEETINGS ||--o{ COMMENTS : has
    MEETINGS ||--o{ SOUNDBITES : clips
    MEETINGS ||--o{ MEETING_TAGS : tagged
    TAGS ||--o{ MEETING_TAGS : categorizes
```

Key indexes:
- `meetings(meeting_date)`, `meetings(title)`
- `transcript_segments(meeting_id, segment_order)`
- `action_items(meeting_id, status)`
- `soundbites(meeting_id)`
- `ON DELETE CASCADE` enforced via SQLite `PRAGMA foreign_keys=ON`.

---

## API Reference

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Service health check |
| `GET` | `/api/meetings` | List meetings with search (`q`), filters (`participant_id`, `source_type`, `tag`, `date_from`, `date_to`), `sort`, pagination, and computed `stats` |
| `POST` | `/api/meetings` | Create meeting from manual form + transcript text |
| `POST` | `/api/meetings/upload` | Create meeting by uploading `.txt`, `.vtt`, or `.json` (max 5 MB) |
| `GET` | `/api/meetings/{id}` | Fetch meeting detail metadata |
| `PUT` | `/api/meetings/{id}` | Update title, date, duration, source, participants, tags |
| `DELETE` | `/api/meetings/{id}` | Cascade-delete meeting and all child records |
| `GET` | `/api/meetings/{id}/transcript` | List transcript segments (optional `speaker` filter) |
| `PATCH` | `/api/meetings/{id}/transcript/{segment_id}` | Inline-edit segment text or speaker name |
| `GET` | `/api/meetings/{id}/transcript/search?q=` | Search segments within a meeting |
| `POST` | `/api/meetings/{id}/transcript/upload` | Replace transcript & regenerate summary |
| `GET` | `/api/meetings/{id}/summary` | Retrieve AI/deterministic summary & chapters |
| `GET` | `/api/meetings/{id}/intelligence` | Speaker talk time/WPM, smart filters, sentiment, topic tracker |
| `GET/POST` | `/api/meetings/{id}/soundbites` | List or create timestamped soundbite clips |
| `DELETE` | `/api/soundbites/{id}` | Delete a soundbite clip |
| `GET/POST` | `/api/meetings/{id}/action-items` | List (optional `status`) or create action items |
| `PUT/DELETE` | `/api/action-items/{id}` | Update status/fields or delete action item |
| `GET` | `/api/participants` | List workspace participants |
| `GET` | `/api/search?q=` | Global search across meetings, transcripts, and action items |
| `GET` | `/api/meetings/{id}/export?format=md\|txt` | Export meeting summary, actions, and transcript |
| `GET/POST` | `/api/meetings/{id}/comments` | List or create transcript comments/highlights |
| `POST` | `/api/meetings/{id}/ask` | AskFred Q&A grounded in meeting transcript |

---

## Local Setup & Running

### 1. Backend Setup (FastAPI + SQLite)

```bash
cd backend
python -m venv venv

# Windows PowerShell:
.\venv\Scripts\Activate.ps1
# macOS/Linux:
# source venv/bin/activate

pip install -r requirements.txt
cp .env.example .env

# Seed 8 realistic meetings (idempotent — safe to re-run)
python seed.py

# Start FastAPI server on http://localhost:8000
uvicorn app.main:app --reload --port 8000
```

Run backend tests:
```bash
cd backend
pytest -v
```

### 2. Frontend Setup (Next.js)

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

Open **http://localhost:3000** in your browser.

### Environment Variables

**`backend/.env`** (see `backend/.env.example`):
- `DATABASE_URL=sqlite:///./fireflies.db`
- `CORS_ORIGINS=http://localhost:3000,http://127.0.0.1:3000`
- `GEMINI_API_KEY=` *(optional; deterministic fallback runs if blank)*
- `GEMINI_MODEL=gemini-2.5-flash`

**`frontend/.env.local`** (see `frontend/.env.example`):
- `NEXT_PUBLIC_API_URL=http://localhost:8000`

---

## Demo Walkthrough

1. **Landing Page (`/`):** Explore the Fireflies.ai landing experience and click **Open Workspace** (or **Get Started For Free**) to enter `/meetings`.
2. **Meetings Library (`/meetings`):** View the one-line stat strip, date-grouped meetings (`Today`, `Yesterday`, `This week`, `Earlier`), saved views, and clickable open action items filter.
3. **Search & Filter (`/search` or `⌘K`):** Type `"Sprint"` or `"Northstar"` to see the **Ask Fred** grounded answer card and timestamped transcript matches.
4. **Open Meeting (`/meetings/[id]`):** Click **Weekly Product Team Sync** to open the split-panel workspace.
5. **Voice Playback & Sync:** Click any transcript line, press **Play** (uses Web Speech API per-speaker voice synthesis), adjust speed (`0.5x`–`2x`) or volume/mute, and watch the active row highlight and auto-scroll.
6. **Smart Search, Soundbites & Summary Lenses:** Inspect speaker talk time/WPM, smart filters (`Questions`, `Metrics`, `Dates`, `Action Cues`), clip a Soundbite to loop it, or switch AI Summary lenses.
7. **Action Items & Inline Editing:** Cycle action item status (`Pending` → `In Progress` → `Completed`), edit any transcript line inline, and refresh to verify persistence.
8. **Upload & Delete:** Use **+ New → Upload transcript** (`.txt`, `.vtt`, `.json`, max 5 MB) to import a meeting, then delete it from the three-dot menu.

---

## Detailed Deployment Guide (Render + Vercel)

### Step 1: Deploy Backend on Render
1. Log in to [Render](https://render.com) and click **New + → Web Service** (or **Blueprint** to auto-import `render.yaml`).
2. Connect the GitHub repository **`gargkomalll/fireflies-ai-clone`**.
3. Configure the Web Service:
   - **Root Directory:** `backend`
   - **Runtime:** `Python 3`
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - **Health Check Path:** `/api/health`
4. *(Recommended for persistent data)* Add a **Disk** on Starter plan:
   - **Mount Path:** `/data` · **Size:** `1 GB`
   - Set `DATABASE_URL=sqlite:////data/app.db`
   - *(On Render's Free tier without a disk, set `DATABASE_URL=sqlite:///./fireflies.db`. FastAPI auto-creates tables and seeds the 8 meetings on startup, though new edits reset when the container sleeps.)*
5. Add temporary `CORS_ORIGINS=http://localhost:3000` and deploy. Copy your live Render URL (e.g. `https://fireflies-clone-api.onrender.com`) and verify `https://fireflies-clone-api.onrender.com/api/health` returns `{"status":"ok"}`.

### Step 2: Deploy Frontend on Vercel
1. Log in to [Vercel](https://vercel.com) and click **Add New → Project**.
2. Import **`gargkomalll/fireflies-ai-clone`**.
3. Set **Root Directory** to **`frontend`** (Framework Preset: `Next.js`).
4. Under **Environment Variables**, add:
   - `NEXT_PUBLIC_API_URL` = `https://fireflies-clone-api.onrender.com` *(no trailing slash)*
5. Click **Deploy** and copy your live Vercel URL (e.g. `https://fireflies-ai-clone.vercel.app`).

### Step 3: Connect CORS on Render
1. Go back to your Render service → **Environment**.
2. Update `CORS_ORIGINS` to:
   `https://fireflies-ai-clone.vercel.app,http://localhost:3000`
3. Save changes (Render restarts automatically). Open your Vercel URL and test `/meetings` and `/meetings/1`.

---

## Assumptions & Limitations

- Single pre-authenticated workspace user (`Komal Garg`); live calendar bot auto-join, OAuth app connectors, and media-file speech-to-text are UI previews (`Upcoming`, `Uploads`, `Integrations`, `Team`, `Settings`).
- Playback uses `window.speechSynthesis` (with Web Audio tone fallback) synchronized to transcript timestamps unless an `audio_url` media source is supplied.

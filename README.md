# Fireflies.ai Clone — Meeting Notes & Transcription Platform

A full-stack SaaS meeting intelligence workspace inspired by **Fireflies.ai**, built with **Next.js (App Router, TypeScript, Tailwind CSS)** and **FastAPI + SQLAlchemy + SQLite**.

---

## Core & Bonus Features

- **Fireflies.ai Landing Page (`/`) & Workspace (`/meetings`)**
  - Pixel-faithful Fireflies.ai landing experience at `/` with interactive feature tabs, FAQ accordion, AskFred helper widget, and direct `Open Workspace` / `Upload` CTAs into `/meetings`.
- **Meetings Library (`/meetings`)**
  - Real-time DB-computed stat cards (Total Meetings, Total Recording Hours, Unique Participants, 7-Day Activity & Open Action Items).
  - Backend-powered search (meeting title, description, participant name), filters (participant, date range, source type, tag), sorting (`newest`, `oldest`, `duration_desc`, `title_asc`), and pagination.
  - Inline three-dot menu (`Open Detail`, `Edit Metadata`, `Export Markdown`, `Delete`) with confirmation modal.
- **Meeting Detail Workspace (`/meetings/[id]`)**
  - Split-panel layout on desktop (synced player + transcript on left; Summary / Smart Search / Actions / Soundbites / Ask AI / Notes on right) and clean stacked tabs on mobile/tablet.
  - Inline editable meeting title, participant pills, interactive tag assignment, Share modal, and header export menu (`.md`, `.txt`, Print/PDF).
- **Synced Voice Player & Interactive Transcript**
  - Play/Pause, ±10s skip, violet waveform scrubber, variable speed (`0.5x`–`2x`), Mute toggle, and Volume slider driven by `useMeetingPlayer`.
  - Uses `window.speechSynthesis` (with distinct browser voices per speaker and Web Audio fallback) so meetings and Soundbite reels speak aloud in sync with the transcript.
  - Clicking any transcript line or summary chapter seeks playback; playback highlights and auto-scrolls the active segment into view.
  - In-transcript search (`n of N` + Prev/Next), speaker filter, and inline segment text/speaker editing (`PATCH /api/meetings/{id}/transcript/{segment_id}`).
- **Smart Search, Soundbites & AI Summary**
  - **Conversation Intelligence (`Smart Search`):** Deterministic speaker talk time & WPM bars, clickable AI Smart Filters (`Questions`, `Metrics`, `Dates`, `Action Cues`), Sentiment Breakdown tiles, and Topic Tracker keywords.
  - **Soundbites & Reels:** Save custom timestamp ranges or clip transcript lines into SQLite `soundbites` and loop them in `AudioPlayer`.
  - **AI Summary Lenses:** Overview, Key Takeaways, Topics Discussed, Decisions Made, clickable Chapters, and lens switcher (`Executive Brief`, `Sales / Discovery`, `Engineering Standup`, `Bullet Digest`) with deterministic fallback + optional `OPENAI_API_KEY`.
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
│   ├── app/                  # App Router pages (/, /meetings, /meetings/[id], /search, /upcoming, /recordings, /playlists, /channels, /integrations, /team, /settings)
│   ├── components/
│   │   ├── detail/           # AudioPlayer, TranscriptPanel, SummarySection, ConversationIntelligencePanel, SoundbitesPanel, ActionItemsSection, AskAIPanel, CommentsPanel, ShareModal
│   │   ├── landing/          # FirefliesLanding, LandingNavbar, LandingHero, LandingSections, FredMascot
│   │   ├── layout/           # AppShell, Sidebar, Header, GlobalSearchModal
│   │   ├── meetings/         # MeetingsLibrary, MeetingRow, MeetingFormModal, UploadTranscriptModal, AddToLiveMeetingModal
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
│   │   ├── services/         # Meeting persistence, summary/AskAI, and conversation intelligence services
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
- `OPENAI_API_KEY=` *(optional; deterministic fallback runs if blank)*
- `OPENAI_MODEL=gpt-4o-mini`

**`frontend/.env.local`** (see `frontend/.env.example`):
- `NEXT_PUBLIC_API_URL=http://localhost:8000`

---

## Demo Walkthrough

1. **Landing Page (`/`):** Explore the Fireflies.ai landing page and click **Open Workspace →** to enter `/meetings`.
2. **Meetings Library (`/meetings`):** View the 4 DB-computed stat cards and 8 seeded meetings.
3. **Search & Filter:** Type `"Sprint"` in the library search bar or press `⌘K` / `Ctrl+K` for Global Search across quotes and action items.
4. **Open Meeting:** Click **Weekly Product Team Sync** to open the split-panel detail workspace.
5. **Synced Voice Player & Transcript:** Click any transcript line, press **Play** to hear spoken voice synthesis per speaker, adjust speed (`1.5x`) or volume, and watch auto-scroll highlight the active segment.
6. **Smart Search, Summary & Soundbites:** Switch summary lenses, click a chapter or Smart Search filter (`Questions`, `Metrics`, `Sentiment`), or clip a Soundbite to loop it.
7. **Toggle Action Items:** Switch to **Actions**, cycle status (`Pending` → `In Progress` → `Completed`), add a new item, and refresh to confirm SQLite persistence.
8. **Upload & Delete:** Click **Upload Transcript**, drop a `.txt`, `.vtt`, or `.json` file, inspect the parsed meeting, then delete it via the three-dot menu.

---

## Deployment (Render + Vercel)

### Step 1: Deploy Backend on Render
1. Go to [dashboard.render.com](https://dashboard.render.com) → **New +** → **Web Service** (or **Blueprint** using `render.yaml`).
2. Connect `gargkomalll/fireflies-ai-clone` and configure:
   - **Root Directory:** `backend`
   - **Runtime:** `Python 3`
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - **Health Check Path:** `/api/health`
3. **Environment Variables & SQLite Disk:**
   - **Starter plan (persistent):** Add a Disk mounted at `/data` (`1 GB`) and set `DATABASE_URL=sqlite:////data/app.db`.
   - **Free plan (ephemeral):** Set `DATABASE_URL=sqlite:///./fireflies.db` (tables & 8 seeded meetings auto-initialize on startup).
   - Set `CORS_ORIGINS=http://localhost:3000` (we will add your Vercel URL in Step 3).
4. Deploy and verify `https://<your-render-service>.onrender.com/api/health` returns `{"status":"ok",...}`.

### Step 2: Deploy Frontend on Vercel
1. Go to [vercel.com/new](https://vercel.com/new) and import `gargkomalll/fireflies-ai-clone`.
2. Set **Root Directory** to `frontend` (Framework Preset: `Next.js`).
3. Under **Environment Variables**, add:
   - `NEXT_PUBLIC_API_URL=https://<your-render-service>.onrender.com` *(no trailing slash)*
4. Click **Deploy** and copy your live Vercel URL (e.g. `https://fireflies-ai-clone.vercel.app`).

### Step 3: Allow Vercel Origin in Render CORS
1. In Render → **Environment**, update `CORS_ORIGINS` to:
   `https://<your-vercel-app>.vercel.app,http://localhost:3000`
2. Save changes (Render restarts automatically). Open your Vercel URL and confirm `/meetings` loads all 8 seeded meetings.

---

## Assumptions & Limitations

- Single pre-authenticated workspace user (`Komal Garg`); authentication/SSO, live calendar bots, and real-time audio capture are showcased as structured workspace preview pages.
- Voice playback uses the browser's `window.speechSynthesis` API (with a Web Audio tone fallback) synchronized to transcript timestamps unless an `audio_url` media source is supplied.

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
  - Seeded summaries plus deterministic transcript extraction fallback for newly created/uploaded meetings (upgrades automatically if `OPENAI_API_KEY` is configured).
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
- `OPENAI_API_KEY=` *(optional; deterministic fallback runs if blank)*
- `OPENAI_MODEL=gpt-4o-mini`

**`frontend/.env.local`** (see `frontend/.env.example`):
- `NEXT_PUBLIC_API_URL=http://localhost:8000`

---

## Demo Walkthrough

1. **Meetings Library (`/`):** View the 4 DB-computed stat cards and 8 seeded meetings.
2. **Search & Filter:** Type `"Sprint"` in the library search bar or press `⌘K` / `Ctrl+K` for Global Search across quotes and action items.
3. **Open Meeting:** Click **Weekly Product Team Sync** to open the split-panel detail workspace.
4. **Click Transcript Line & Check Sync:** Click any transcript line around `02:00`, press **Play**, adjust speed (`1.5x`), and watch the active row highlight and auto-scroll.
5. **Explore AI Summary & Chapters:** Click a chapter in the **Summary** tab and confirm the player and transcript jump to that exact timestamp.
6. **Toggle Action Items:** Switch to **Action Items**, cycle a status from `Pending` → `In Progress` → `Completed`, add a new item, and refresh the page to confirm SQLite persistence.
7. **Upload Transcript:** Return to `/`, click **Upload Transcript**, drop a `.txt`, `.vtt`, or `.json` file, and inspect the auto-parsed transcript and generated summary.
8. **Delete Meeting:** Open the three-dot menu on your uploaded test meeting and confirm deletion; verify stat cards and SQLite rows update immediately.

---

## Deployment (Render + Vercel)

1. **Backend on Render:**
   - Use the included `render.yaml` blueprint (root directory: `backend`).
   - Mount a persistent disk at `/data` and set `DATABASE_URL=sqlite:////data/app.db` so SQLite persists across deploys. *(If deployed without a persistent disk on an ephemeral tier, FastAPI automatically creates tables and runs the idempotent `seed_database` on startup, though user-created edits reset on container restart.)*
   - Set `CORS_ORIGINS` to your Vercel production URL (e.g. `https://your-app.vercel.app`).
2. **Frontend on Vercel:**
   - Import the repo in Vercel and set **Root Directory** to `frontend`.
   - Set environment variable `NEXT_PUBLIC_API_URL` to your Render backend URL (e.g. `https://fireflies-clone-api.onrender.com`).

---

## Assumptions & Limitations

- Single pre-authenticated workspace user (`Komal Garg`); authentication/SSO, live calendar bots, and real-time speech-to-text streaming are showcased as structured Coming Soon pages.
- Playback uses a wall-clock simulated player synchronized to transcript timestamps unless an `audio_url` media source is supplied.

from datetime import date, datetime, timedelta, timezone
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.database import Base, SessionLocal, engine
from app.models import (
    ActionItem,
    Comment,
    Meeting,
    MeetingParticipant,
    MeetingSummary,
    MeetingTag,
    Participant,
    Tag,
    TranscriptSegment,
)

PARTICIPANTS_DATA = [
    ("Komal Garg", "komal@fireflies-clone.dev", "Product Lead", "#6366f1"),
    ("Aarav Mehta", "aarav@fireflies-clone.dev", "Staff Engineer", "#0ea5e9"),
    ("Priya Nair", "priya@fireflies-clone.dev", "Product Designer", "#ec4899"),
    ("Marcus Vance", "marcus@fireflies-clone.dev", "Engineering Manager", "#10b981"),
    ("Elena Rostova", "elena@fireflies-clone.dev", "Marketing Director", "#f59e0b"),
    ("Daniel Kim", "daniel@fireflies-clone.dev", "Solutions Architect", "#8b5cf6"),
    ("Sofia Alvarez", "sofia@fireflies-clone.dev", "Customer Success Lead", "#14b8a6"),
    ("Liam O'Connor", "liam@fireflies-clone.dev", "Account Executive", "#ef4444"),
]

TAG_DATA = [
    ("Product", "#6366f1"),
    ("Engineering", "#0ea5e9"),
    ("Sprint", "#10b981"),
    ("Marketing", "#f59e0b"),
    ("Customer", "#14b8a6"),
    ("Design", "#ec4899"),
    ("Strategy", "#8b5cf6"),
    ("Risk", "#ef4444"),
]


def _build_segments(turns: list[tuple[str, str]], avg_gap: int = 58) -> list[dict]:
    """Converts (speaker, line) tuples into sequential timestamped segments."""
    segments: list[dict] = []
    cursor = 4.0
    for idx, (speaker, text) in enumerate(turns):
        # Realistic speech length proportional to word count, scaled to fit meeting duration
        words = len(text.split())
        dur = max(18.0, min(float(avg_gap), words * 2.1))
        start = round(cursor, 1)
        end = round(start + dur, 1)
        segments.append(
            {
                "speaker_name": speaker,
                "segment_order": idx,
                "start_time": start,
                "end_time": end,
                "text": text,
            }
        )
        cursor = end + 3.0
    return segments


MEETINGS_SEED = [
    {
        "title": "Weekly Product Team Sync",
        "days_ago": 1,
        "hour": 10,
        "source_type": "zoom",
        "host_name": "Komal Garg",
        "description": "Weekly cross-functional sync on onboarding funnel metrics, AI search latency, and Q4 roadmap milestones.",
        "participants": ["Komal Garg", "Aarav Mehta", "Priya Nair", "Marcus Vance"],
        "tags": ["Product", "Engineering"],
        "turns": [
            ("Komal Garg", "Good morning everyone, thanks for hopping on our Weekly Product Team Sync. Let's start by reviewing last week's activation metrics."),
            ("Priya Nair", "Morning! After shipping the simplified three-step onboarding checklist on Tuesday, day-one activation jumped from 42 percent to 54 percent."),
            ("Komal Garg", "That twelve-point lift is huge. Did we see any drop-off on the calendar connection step specifically?"),
            ("Priya Nair", "Slightly, around 9 percent of users skip Google Calendar OAuth when they first land, mostly because they want to upload a sample file first."),
            ("Marcus Vance", "Makes sense. Giving them an immediate 'Upload Transcript' CTA right next to calendar sync lowered early abandonment in our session replays."),
            ("Aarav Mehta", "On the backend side, transcript ingestion p95 latency dropped from 1.8 seconds down to 410 milliseconds after we moved speaker normalization into a single pass."),
            ("Komal Garg", "Awesome work Aarav. Are there any edge cases left with WebVTT files exported from Microsoft Teams?"),
            ("Aarav Mehta", "Yes, Teams exports include voice tags with nested spans and sometimes millisecond commas. I added regex stripping and fallback timestamps yesterday."),
            ("Marcus Vance", "We should also make sure the file upload modal clearly caps uploads at 5 megabytes and shows inline validation before hitting the server."),
            ("Priya Nair", "Agreed, I designed a dropzone state with instant client-side size and extension checks for txt, vtt, and json."),
            ("Komal Garg", "Next topic: let's talk about the interactive transcript player on the meeting detail screen."),
            ("Priya Nair", "Users in our beta cohort loved clicking a sentence to jump the audio scrub bar, though they asked for a clearer active highlight."),
            ("Aarav Mehta", "We wired a single currentTime state hook shared between the AudioPlayer, Chapter list, and TranscriptSegment list so nothing drifts out of sync."),
            ("Marcus Vance", "What happens when someone filters the transcript by speaker while playback is running?"),
            ("Aarav Mehta", "Playback keeps ticking at the exact timestamp, and once they clear the speaker filter, auto-scroll snaps right back to the active segment."),
            ("Komal Garg", "Let's also verify that transcript search shows 'n of N' navigation arrows so reviewers can jump straight to matches."),
            ("Priya Nair", "Yes, I included next and previous match buttons inside the search toolbar with highlighted yellow match chips."),
            ("Marcus Vance", "Switching gears to Action Items: right now users can toggle status between Pending, In Progress, and Completed."),
            ("Komal Garg", "Do we need priority badges and due dates visible directly in the row without opening an edit modal?"),
            ("Priya Nair", "Definitely. High, Medium, and Low pills plus an inline status cycle button cut down clicks during post-meeting triage."),
            ("Aarav Mehta", "Database-wise, action items are normalized with a foreign key to participants and an index on meeting_id and status for fast filtering."),
            ("Komal Garg", "Great. Let's check in on our AI Summary reliability when customers run self-hosted deployments without an OpenAI key."),
            ("Aarav Mehta", "If OPENAI_API_KEY is empty, our summary service automatically falls back to deterministic extraction—generating overview, takeaways, decisions, and timestamped chapters."),
            ("Marcus Vance", "That guarantees zero hard failures during demos or offline testing."),
            ("Komal Garg", "What about exporting notes for folks who live in Notion or Linear?"),
            ("Priya Nair", "We can expose Markdown and plain text download buttons right in the meeting header menu."),
            ("Aarav Mehta", "I already stubbed the export endpoint returning attachment headers for both .md and .txt formats."),
            ("Komal Garg", "Let's make sure every destructive action, like deleting a meeting, opens a confirmation dialog and cascades cleanly."),
            ("Marcus Vance", "Confirmed—SQLite foreign keys pragma is enabled on every connection so deleting a meeting wipes its segments, summary, and action items."),
            ("Komal Garg", "Before we wrap, any blockers for Friday's release candidate?"),
            ("Priya Nair", "None from design, just final responsive checks at 375px mobile width."),
            ("Komal Garg", "Perfect. Let's lock the release scope and reconvene next Monday at 10 AM. Thanks everyone!"),
        ],
        "summary": {
            "overview": "The product and engineering leads reviewed onboarding conversion gains (+12% activation), backend transcript ingestion optimizations (410ms p95), and UX refinements for the synced player, transcript search, and action items workflow ahead of Friday's release candidate.",
            "key_takeaways": [
                "Three-step onboarding raised day-one activation from 42% to 54%; keeping an immediate transcript upload path reduces OAuth abandonment.",
                "Backend transcript parsing p95 latency improved from 1.8s to 410ms with WebVTT voice-tag cleanup.",
                "A shared playback time context keeps the player, chapters, and auto-scrolling transcript strictly synchronized.",
                "Deterministic summary fallback ensures full functionality without requiring an external LLM API key.",
            ],
            "topics_discussed": [
                {"topic": "Onboarding & Activation Metrics", "summary": "Reviewed 12% activation improvement and upload-first fallback for users skipping calendar OAuth."},
                {"topic": "Transcript Ingestion & Player Sync", "summary": "Discussed VTT edge cases, 5MB validation, shared playback time state, and speaker filtering."},
                {"topic": "Action Items & Export Workflows", "summary": "Aligned on inline status pills, Markdown/TXT export, and cascade delete confirmation."},
            ],
            "decisions_made": [
                "Ship client-side 5MB and extension (.txt/.vtt/.json) validation before upload.",
                "Maintain deterministic summary generation as the zero-config default when no LLM key is set.",
                "Expose one-click Markdown and TXT exports in the meeting detail header.",
            ],
        },
        "action_items": [
            ("Finalize responsive audit for mobile detail stacked view", "Verify 375px and 768px breakpoints across transcript and summary tabs.", "Priya Nair", 2, "high", "in_progress"),
            ("Add WebVTT millisecond comma regression tests", "Cover Microsoft Teams VTT exports with nested voice tags.", "Aarav Mehta", 3, "high", "completed"),
            ("Configure Markdown and TXT export dropdown in header", "Wire /api/meetings/{id}/export endpoint with toast feedback.", "Marcus Vance", 4, "medium", "pending"),
            ("Publish release candidate checklist in Notion", "Document QA sign-off criteria before Friday tag.", "Komal Garg", 2, "medium", "pending"),
        ],
        "comments": [
            ("Priya Nair", "Love the 12% activation jump—let's highlight the Upload Transcript CTA above the fold.", "day-one activation jumped from 42 percent to 54 percent"),
        ],
    },
    {
        "title": "Sprint Planning",
        "days_ago": 2,
        "hour": 14,
        "source_type": "google_meet",
        "host_name": "Marcus Vance",
        "description": "Sprint 24 capacity planning, story point estimation, and dependency sequencing for search and tagging.",
        "participants": ["Marcus Vance", "Aarav Mehta", "Komal Garg", "Daniel Kim"],
        "tags": ["Sprint", "Engineering"],
        "turns": [
            ("Marcus Vance", "Welcome to Sprint 24 Planning. Our team velocity over the last three sprints has averaged 34 story points."),
            ("Komal Garg", "Before we size tickets, I want to make sure global search across meetings and action items is our P0 priority."),
            ("Aarav Mehta", "Agreed. Right now users can search meeting titles in the library, but they also want to find a quote inside any transcript."),
            ("Daniel Kim", "If we add a unified `/api/search?q=` endpoint that queries meetings, transcript segments, and action items, what's the expected query latency?"),
            ("Aarav Mehta", "With SQLite indexes on meeting title and segment meeting_id plus order, queries under 50k segments return in under 25 milliseconds."),
            ("Marcus Vance", "Let's estimate that backend search endpoint plus frontend quick-jump modal at 5 story points."),
            ("Komal Garg", "Next ticket: pagination and filtering in the Meetings Library—filtering by participant, date range, and sort order."),
            ("Daniel Kim", "Make sure the total recording duration and total participant count stat cards reflect the database totals accurately."),
            ("Aarav Mehta", "Yes, I'll compute stats directly in the repository query so adding or deleting a meeting immediately updates all four cards."),
            ("Marcus Vance", "Let's put 3 points on the library filters and stat cards synchronization."),
            ("Komal Garg", "Third priority is tagging and categorization—allowing users to attach tags like Product, Engineering, or Customer to any meeting."),
            ("Priya Nair" if False else "Daniel Kim", "Should tags be filterable right from the Meetings Library toolbar?"),
            ("Komal Garg", "Yes, clicking a tag pill or picking one from the filter dropdown should narrow the list cleanly."),
            ("Aarav Mehta", "We'll model Tag and MeetingTag as a many-to-many join table with unique constraints so there are never duplicate tags."),
            ("Marcus Vance", "Estimating tags backend and UI pills at 3 points. What about dark mode support?"),
            ("Komal Garg", "Let's keep dark mode as a stretch ticket—2 points—using a clean class toggle persisted in localStorage."),
            ("Daniel Kim", "On deployment infrastructure, we need Render config and Vercel environment variable docs ready before the sprint ends."),
            ("Aarav Mehta", "I'll draft `render.yaml` with a persistent disk mounted at `/data` and `DATABASE_URL=sqlite:////data/app.db`."),
            ("Marcus Vance", "And if someone runs it on a free tier without a persistent disk, startup should auto-seed idempotently so the app never boots empty."),
            ("Aarav Mehta", "Right, checking if meetings count is zero on FastAPI lifespan startup handles that safely without duplicating rows."),
            ("Komal Garg", "Let's also verify CORS configuration reads `CORS_ORIGINS` from the environment so Vercel preview URLs work."),
            ("Daniel Kim", "Good catch. Let's include a `.env.example` in both `frontend/` and `backend/`."),
            ("Marcus Vance", "Let's check capacity: Aarav has 13 points available, Daniel has 11 points, and I'm taking 8 points of platform work."),
            ("Komal Garg", "That gives us 32 committed points against a 34-point average—healthy buffer for bug fixes."),
            ("Daniel Kim", "Are there any external blockers from QA or security?"),
            ("Marcus Vance", "None, though we should write API integration tests with pytest covering CRUD, upload validation, and cascade deletes."),
            ("Aarav Mehta", "I'll add a test suite under `backend/tests/` and run it in CI before merging."),
            ("Komal Garg", "Let's also verify every modal supports Escape key and overlay click dismissal for keyboard accessibility."),
            ("Daniel Kim", "And toast notifications on every create, update, delete, and error state."),
            ("Marcus Vance", "Sounds solid. Let's commit to Sprint 24 scope and move tickets into Ready for Dev."),
            ("Komal Garg", "All set on my end—good luck with Sprint 24 everyone!"),
        ],
        "summary": {
            "overview": "The engineering and product team planned Sprint 24 with 32 committed story points, prioritizing unified cross-meeting search, library filters, meeting tagging, SQLite persistent disk deployment on Render, and automated pytest coverage.",
            "key_takeaways": [
                "Committed 32 story points against 34-point historical velocity to leave buffer for polish and QA.",
                "Global search will query meetings, transcript segments, and action items with timestamp deep-linking.",
                "Deployment setup uses Render persistent disk for SQLite plus idempotent startup seeding fallback.",
            ],
            "topics_discussed": [
                {"topic": "Global Search & Indexing", "summary": "Scoped unified /api/search endpoint returning timestamped transcript hits."},
                {"topic": "Library Filtering & Tags", "summary": "Designed normalized Tag/MeetingTag schema and stat card aggregation."},
                {"topic": "Deployment & Testing", "summary": "Planned render.yaml persistent disk, CORS env config, and pytest suite."},
            ],
            "decisions_made": [
                "Lock Sprint 24 scope at 32 story points with Global Search as P0.",
                "Enable idempotent startup seeding when the database is empty.",
                "Require Escape/overlay dismissal and toast feedback across all modals.",
            ],
        },
        "action_items": [
            ("Implement unified /api/search backend endpoint", "Search meetings, transcript text, and action items.", "Aarav Mehta", 3, "high", "completed"),
            ("Create render.yaml and .env.example templates", "Configure persistent SQLite disk and CORS env vars.", "Daniel Kim", 4, "medium", "in_progress"),
            ("Add pytest integration tests for CRUD and uploads", "Verify 5MB limit, format checks, and cascade deletes.", "Aarav Mehta", 5, "high", "pending"),
            ("Review keyboard accessibility for dialogs and tabs", "Confirm Esc close and focus states.", "Marcus Vance", 4, "low", "pending"),
        ],
        "comments": [],
    },
    {
        "title": "Q4 Marketing Strategy",
        "days_ago": 3,
        "hour": 11,
        "source_type": "zoom",
        "host_name": "Elena Rostova",
        "description": "Quarterly demand generation review, PLG funnel messaging, webinar calendar, and paid acquisition budget.",
        "participants": ["Elena Rostova", "Komal Garg", "Liam O'Connor", "Sofia Alvarez"],
        "tags": ["Marketing", "Strategy"],
        "turns": [
            ("Elena Rostova", "Thanks for joining our Q4 Marketing Strategy session. Our main goal today is aligning on pipeline targets and product-led messaging."),
            ("Liam O'Connor", "From sales, prospects are responding well to 'instant post-meeting action items' rather than generic transcription."),
            ("Elena Rostova", "That matches our ad copy split test—landing pages emphasizing automated follow-ups converted 28 percent higher."),
            ("Komal Garg", "From the product side, we're launching shareable Markdown summaries and AskFred AI Q&A next week, which makes a great launch hook."),
            ("Sofia Alvarez", "Our customer success team also has three enterprise champions willing to co-host a live workflow webinar in November."),
            ("Elena Rostova", "Awesome, let's slot the webinar for November 14th and build a dedicated registration page."),
            ("Liam O'Connor", "Can we include a 3-minute live demo showing transcript upload, synced playback, and exporting action items?"),
            ("Komal Garg", "Yes, I can record a crisp walkthrough or join live to showcase the new detail view."),
            ("Elena Rostova", "Let's look at channel budget allocation: 45 percent search intent, 30 percent LinkedIn, 25 percent content and partnerships."),
            ("Liam O'Connor", "LinkedIn retargeting on pricing-page visitors produced our lowest cost per qualified demo last month."),
            ("Sofia Alvarez", "What about onboarding email drips for self-serve signups who haven't recorded a second meeting yet?"),
            ("Elena Rostova", "Good point—we're rewriting the Day 3 email to include a sample VTT transcript template users can drop straight in."),
            ("Komal Garg", "Love that idea. Having a ready-to-upload sample file removes friction for evaluators."),
            ("Elena Rostova", "Let's check SEO content: we have six comparison guides drafted targeting remote engineering and product managers."),
            ("Liam O'Connor", "Make sure we highlight privacy controls and bring-your-own-key flexibility—security teams ask about that on every call."),
            ("Sofia Alvarez", "True, especially healthcare and fintech buyers who ask where transcripts are stored."),
            ("Elena Rostova", "We'll add a clear Security & Data Ownership section to the Q4 battlecards."),
            ("Komal Garg", "Should we also publish a public changelog post for the Sprint 24 upgrades?"),
            ("Elena Rostova", "Yes, bundling search, tags, and dark mode into a 'Fall Release' blog post will drive great organic traffic."),
            ("Liam O'Connor", "What's our MQL target for Q4 overall?"),
            ("Elena Rostova", "We're targeting 1,400 marketing qualified leads with a 22 percent MQL-to-SQL conversion rate."),
            ("Sofia Alvarez", "And on expansion revenue, Customer Success is targeting 15 team-tier upgrades from existing solo power users."),
            ("Komal Garg", "I'll share usage cohorts showing teams with more than 10 meetings per week so Sofia can prioritize outreach."),
            ("Elena Rostova", "Let's review creative deadlines: webinar deck outline due next Wednesday, final ad creatives by Friday."),
            ("Liam O'Connor", "I'll send over the top five objection-handling quotes from October discovery calls by tomorrow afternoon."),
            ("Sofia Alvarez", "And I'll confirm speaker availability with our two customer panelists before end of week."),
            ("Elena Rostova", "Perfect. Any concerns about Q4 attribution tracking in HubSpot?"),
            ("Liam O'Connor", "Just ensuring UTM source parameters flow cleanly into trial signup records."),
            ("Komal Garg", "Engineering already preserves UTM params on initial session storage."),
            ("Elena Rostova", "Great, then we're aligned. Let's execute and review mid-quarter pacing in three weeks!"),
        ],
        "summary": {
            "overview": "Marketing, Product, Sales, and Customer Success aligned on Q4 demand generation priorities, centering messaging on automated post-meeting action items, planning a November 14 customer webinar, and setting a 1,400 MQL target.",
            "key_takeaways": [
                "Messaging focused on post-meeting action items outperformed generic transcription copy by 28%.",
                "Budget split set to 45% search, 30% LinkedIn, and 25% content/partnerships.",
                "Q4 targets 1,400 MQLs (22% MQL-to-SQL) and 15 team-tier expansions.",
            ],
            "topics_discussed": [
                {"topic": "Positioning & Ad Performance", "summary": "Evaluated split-test wins and security battlecard needs."},
                {"topic": "November Customer Webinar", "summary": "Scheduled Nov 14 webinar featuring live transcript & action-item demo."},
                {"topic": "PLG Activation & Expansion", "summary": "Planned Day-3 sample transcript email and high-usage cohort outreach."},
            ],
            "decisions_made": [
                "Lead Q4 campaigns with action-item automation and Fall Release changelog.",
                "Host live customer workflow webinar on November 14.",
                "Allocate 45/30/25 split across Search, LinkedIn, and Content.",
            ],
        },
        "action_items": [
            ("Confirm two customer panelists for Nov 14 webinar", "Coordinate schedules and send brief.", "Sofia Alvarez", 3, "high", "in_progress"),
            ("Share top 5 sales discovery objections", "Compile October call notes for battlecards.", "Liam O'Connor", 1, "medium", "completed"),
            ("Draft Fall Release blog post and Day-3 sample VTT email", "Highlight search, tags, and AskFred Q&A.", "Elena Rostova", 5, "high", "pending"),
            ("Export high-usage solo team cohorts for CS outreach", "Filter workspaces with >10 meetings/week.", "Komal Garg", 4, "medium", "pending"),
        ],
        "comments": [],
    },
    {
        "title": "Engineering Architecture Review",
        "days_ago": 5,
        "hour": 16,
        "source_type": "teams",
        "host_name": "Aarav Mehta",
        "description": "Deep-dive architectural review of SQLite concurrency, normalized schema design, REST API boundaries, and playback state management.",
        "participants": ["Aarav Mehta", "Marcus Vance", "Daniel Kim", "Komal Garg"],
        "tags": ["Engineering", "Strategy"],
        "turns": [
            ("Aarav Mehta", "Thanks for joining the Engineering Architecture Review. Today we're locking down the persistence layer, API separation, and frontend state model."),
            ("Daniel Kim", "Let's start with SQLite: since we're deploying on a single Render instance with a mounted disk, how are we handling concurrent writes?"),
            ("Aarav Mehta", "SQLAlchemy uses `check_same_thread=False` with short-lived request-scoped sessions, and we can enable WAL mode or foreign key pragmas on connect."),
            ("Marcus Vance", "Enabling `PRAGMA foreign_keys=ON` on every SQLite connection is critical—otherwise `ON DELETE CASCADE` silently becomes a no-op."),
            ("Aarav Mehta", "Already wired via SQLAlchemy's `@event.listens_for(engine, 'connect')` hook so deletes cascade reliably across segments, summaries, and action items."),
            ("Daniel Kim", "What about normalization? Are we storing transcript segments as a JSON blob or separate rows?"),
            ("Aarav Mehta", "Separate normalized rows in `transcript_segments` with a composite index on `(meeting_id, segment_order)`. That makes SQL `ILIKE` search and speaker filtering fast."),
            ("Komal Garg", "And for `meeting_summaries`, JSON columns for takeaways, topics, decisions, and chapters keep reads single-query without five extra join tables."),
            ("Marcus Vance", "That's a clean pragmatic boundary: normalize entities you filter or mutate individually, use JSON only for structured summary lists."),
            ("Daniel Kim", "Let's review the FastAPI folder separation: routes, schemas, models, services, and utils."),
            ("Aarav Mehta", "Routes stay thin—just request validation, HTTP status codes, and calling service helpers. Parsing lives in `utils/parsers.py`, summary generation in `services/summary_service.py`."),
            ("Marcus Vance", "How are we validating uploaded files to prevent memory spikes or malformed inputs?"),
            ("Aarav Mehta", "We enforce a strict 5 MB byte ceiling and restrict extensions to `.txt`, `.vtt`, and `.json`, returning clear 400 errors on invalid files."),
            ("Komal Garg", "On the frontend, what's the architecture for keeping the audio player and transcript synchronized?"),
            ("Daniel Kim", "We built a dedicated `useMeetingPlayer` hook/context holding `currentTime`, `duration`, `isPlaying`, `playbackRate`, and `seekTo`."),
            ("Aarav Mehta", "So clicking any transcript line or summary chapter calls `seekTo(startTime)`, which immediately updates `currentTime` and activates the matching segment."),
            ("Marcus Vance", "And during playback, a `requestAnimationFrame` or 100ms interval ticks `currentTime` forward by `delta * playbackRate`."),
            ("Daniel Kim", "Yes! Using `useEffect` with `scrollIntoView({ behavior: 'smooth', block: 'nearest' })` on active segment change keeps the active line centered without hijacking manual scroll if paused."),
            ("Komal Garg", "Should we add a toggle to pause auto-scroll if the user is reading further down the transcript?"),
            ("Daniel Kim", "Smart—an 'Auto-scroll' toggle pill in the transcript header lets power users read ahead without fighting the player."),
            ("Marcus Vance", "How are we handling Next.js App Router client vs server boundaries?"),
            ("Aarav Mehta", "Shared API client in `frontend/lib/api.ts` reads `NEXT_PUBLIC_API_URL`, with typed interfaces in `frontend/types/meeting.ts`."),
            ("Komal Garg", "Let's make sure every fetch shows loading skeletons first and graceful retry banners if the FastAPI server is restarting."),
            ("Daniel Kim", "Agreed, Render free/starter instances can take a few seconds on cold start, so clear retry UI avoids confusion."),
            ("Marcus Vance", "What about CORS?"),
            ("Aarav Mehta", "Configured via `CORS_ORIGINS` comma-separated env var so both localhost and production Vercel origins are allowed cleanly."),
            ("Daniel Kim", "Any plans to support WebSockets for live transcription later?"),
            ("Komal Garg", "Yes, that's slated for Phase 2 under Integrations & Live Bot—for now we show a polished Coming Soon view for live recording."),
            ("Marcus Vance", "Everything looks cohesive and interview-ready. Let's document these trade-offs in `DECISIONS.md`."),
            ("Aarav Mehta", "I'll write up `DECISIONS.md` covering schema normalization, playback sync, and deterministic summary fallback."),
        ],
        "summary": {
            "overview": "Conducted a comprehensive architecture review covering SQLite foreign-key enforcement, normalized transcript/action-item tables, thin FastAPI route boundaries, 5MB upload validation, and the React player-transcript synchronization hook.",
            "key_takeaways": [
                "SQLite `PRAGMA foreign_keys=ON` enabled on connect guarantees true cascade deletion.",
                "Normalized `transcript_segments` and `action_items` support indexed filtering and search, while summary arrays use JSON.",
                "Single `useMeetingPlayer` state drives simulated playback, speed scaling (0.5x–2x), chapter jumps, and transcript auto-scroll.",
            ],
            "topics_discussed": [
                {"topic": "SQLite & Schema Normalization", "summary": "Validated PRAGMA foreign_keys, composite segment indexes, and JSON boundary for summaries."},
                {"topic": "FastAPI Layering & Validation", "summary": "Confirmed routes/services/parsers split and 5MB upload limits."},
                {"topic": "Frontend Player Sync Hook", "summary": "Reviewed shared currentTime state, chapter seeking, and auto-scroll toggle."},
            ],
            "decisions_made": [
                "Enforce SQLite foreign_keys PRAGMA in database engine connect listener.",
                "Keep transcript segments normalized and summary lists as JSON columns.",
                "Document core architectural trade-offs in DECISIONS.md.",
            ],
        },
        "action_items": [
            ("Write DECISIONS.md with schema and sync rationale", "Include interview-ready tradeoffs for SQLite and player sync.", "Aarav Mehta", 2, "high", "completed"),
            ("Add auto-scroll toggle to interactive transcript header", "Allow users to read ahead while audio plays.", "Daniel Kim", 3, "medium", "in_progress"),
            ("Add retry UI banner for backend cold-start errors", "Show clear error recovery in Meetings Library.", "Marcus Vance", 4, "medium", "pending"),
        ],
        "comments": [
            ("Marcus Vance", "PRAGMA foreign_keys=ON is a classic SQLite gotcha—glad we caught it early.", "otherwise ON DELETE CASCADE silently becomes a no-op"),
        ],
    },
    {
        "title": "Client Onboarding",
        "days_ago": 6,
        "hour": 15,
        "source_type": "google_meet",
        "host_name": "Sofia Alvarez",
        "description": "Kickoff onboarding call with Apex Logistics covering workspace setup, transcript imports, and team training.",
        "participants": ["Sofia Alvarez", "Liam O'Connor", "Daniel Kim", "Komal Garg"],
        "tags": ["Customer", "Product"],
        "turns": [
            ("Sofia Alvarez", "Hi everyone, welcome to the Apex Logistics onboarding kickoff! Today we'll walk through migrating your historical meeting transcripts and setting up team workflows."),
            ("Liam O'Connor", "Thanks Sofia! Apex has around 40 weekly operations calls currently stored as `.vtt` and `.txt` exports."),
            ("Daniel Kim", "Our Upload Transcript flow supports `.txt`, `.vtt`, and `.json` up to 5 megabytes per file, and automatically detects speaker names and timestamps."),
            ("Sofia Alvarez", "Let's verify what happens when a `.txt` export doesn't include explicit timestamps."),
            ("Daniel Kim", "Our parser detects speaker prefixes like `Alice: ...` and estimates realistic sequential timestamps so playback and chapters still work out of the box."),
            ("Komal Garg", "And right after upload, our summary engine generates an Overview, Key Takeaways, Topics Discussed, Decisions Made, and clickable Chapters."),
            ("Liam O'Connor", "Apex's operations managers asked if they can edit meeting titles and add missing participants after importing."),
            ("Sofia Alvarez", "Yes! From either the Meetings Library three-dot menu or the detail page header, they can update title, date, source, and participants anytime."),
            ("Komal Garg", "They can also attach tags like `Customer` or `Risk` to group calls by account or department."),
            ("Daniel Kim", "Let's check action item tracking—Apex tracks follow-ups in Jira, so during the call they want to assign owners and priorities here first."),
            ("Sofia Alvarez", "In the Action Items tab, each item supports title, description, assignee, due date, priority, and status from Pending to In Progress to Completed."),
            ("Liam O'Connor", "Can they export the summary and action items to share with executives who don't log into the platform?"),
            ("Komal Garg", "One click in the top menu exports the full summary, action items, and transcript as clean Markdown or plain text."),
            ("Daniel Kim", "What about finding specific commitments across dozens of operations calls?"),
            ("Sofia Alvarez", "They can use Global Search in the top bar to jump straight to any matching transcript quote or action item."),
            ("Liam O'Connor", "Also, Apex asked about Zoom and Google Calendar auto-join bots—what's our timeline on that?"),
            ("Komal Garg", "Live calendar bot auto-join is currently on our Integrations roadmap—we have a dedicated Integrations status page inside the app."),
            ("Sofia Alvarez", "For Phase 1 this week, manual meeting creation and bulk file uploads cover 100 percent of their historical archive."),
            ("Daniel Kim", "Let's schedule a 30-minute training workshop for their 12 team leads next Tuesday."),
            ("Liam O'Connor", "I'll send the calendar invite and share our sample `.vtt` and `.json` templates beforehand."),
            ("Sofia Alvarez", "Did Apex confirm their primary workspace admin?"),
            ("Liam O'Connor", "Yes, Jordan Patel will be workspace admin and manage participant lists."),
            ("Komal Garg", "Great, we'll preload Jordan's team members as workspace participants so assigning action items autocompletes cleanly."),
            ("Daniel Kim", "Any security questionnaire items still open?"),
            ("Liam O'Connor", "Just confirming that deleted meetings cascade-remove all transcript text immediately."),
            ("Daniel Kim", "Confirmed—deletion permanently removes the meeting, transcript segments, summary, and action items."),
            ("Sofia Alvarez", "Let's aim to have their first 10 historical calls imported by Thursday."),
            ("Liam O'Connor", "Sounds good, I'll check in with Jordan tomorrow morning."),
            ("Komal Garg", "Thanks everyone, excited to get Apex rolling!"),
            ("Sofia Alvarez", "Talk soon!"),
        ],
        "summary": {
            "overview": "Onboarding kickoff for Apex Logistics covering historical .vtt/.txt transcript migration, metadata editing, action-item ownership, Markdown exports, and scheduling next Tuesday's team lead training.",
            "key_takeaways": [
                "Apex will migrate 40 weekly operations calls via .vtt and .txt upload.",
                "Automatic fallback timestamps handle plain-text transcripts without explicit timecodes.",
                "Team lead workshop scheduled for next Tuesday with Jordan Patel as workspace admin.",
            ],
            "topics_discussed": [
                {"topic": "Transcript Migration Formats", "summary": "Covered .txt, .vtt, and .json parsing with 5MB ceiling."},
                {"topic": "Action Items & Exports", "summary": "Demonstrated assignee tracking, priorities, and Markdown export."},
                {"topic": "Training & Security", "summary": "Confirmed immediate cascade deletion and Tuesday training workshop."},
            ],
            "decisions_made": [
                "Import Apex's first 10 historical transcripts by Thursday.",
                "Schedule 30-minute team lead training for next Tuesday.",
                "Designate Jordan Patel as primary workspace admin.",
            ],
        },
        "action_items": [
            ("Send sample .vtt and .json templates to Jordan Patel", "Help Apex validate their export script.", "Liam O'Connor", 1, "high", "completed"),
            ("Schedule Tuesday team lead training workshop", "Invite 12 Apex operations leads.", "Sofia Alvarez", 2, "high", "in_progress"),
            ("Import initial batch of 10 historical operations calls", "Verify speaker labels and generated chapters.", "Daniel Kim", 3, "medium", "pending"),
            ("Confirm security cascade deletion documentation", "Send data retention one-pager to Apex IT.", "Komal Garg", 4, "low", "pending"),
        ],
        "comments": [],
    },
    {
        "title": "Project Status and Risk Review",
        "days_ago": 8,
        "hour": 9,
        "source_type": "zoom",
        "host_name": "Marcus Vance",
        "description": "Bi-weekly delivery status check, dependency risk register, and mitigation owners for Q4 platform launch.",
        "participants": ["Marcus Vance", "Komal Garg", "Aarav Mehta", "Priya Nair", "Daniel Kim"],
        "tags": ["Risk", "Product", "Engineering"],
        "turns": [
            ("Marcus Vance", "Let's kick off our Project Status and Risk Review. Overall health is Green-Amber; let's walk through our top four delivery risks."),
            ("Komal Garg", "Risk one is transcript parsing edge cases when users paste unstructured meeting notes into the manual creation form."),
            ("Aarav Mehta", "We mitigated that by building a multi-pattern parser that handles `[MM:SS] Speaker: text`, `Speaker: text`, and plain paragraphs seamlessly."),
            ("Marcus Vance", "Good, let's mark parsing fragility down to Low risk. Risk two: player-transcript desync on rapid scrubbing or speed changes."),
            ("Daniel Kim", "In testing at 2x speed, jumping between chapters while playing caused a brief double-scroll jitter. I debounced scrollIntoView to fire only when activeSegmentId changes."),
            ("Priya Nair", "I tested 0.5x, 1x, 1.5x, and 2x this morning—much smoother now, no flicker."),
            ("Marcus Vance", "Nice fix. Risk three: ephemeral storage on cloud free tiers wiping SQLite data after container restarts."),
            ("Aarav Mehta", "We documented Render persistent disk mounting via `DATABASE_URL` and added automatic startup seeding if the DB boots empty."),
            ("Komal Garg", "Let's make sure the README explicitly notes both persistent disk setup and ephemeral fallback behavior so reviewers aren't surprised."),
            ("Marcus Vance", "Agreed. Risk four: scope creep on bonus features delaying core CRUD and accessibility polish."),
            ("Komal Garg", "Our rule is mandatory features first—CRUD, synced player, transcript search, summary, action items—and only then bonus items like dark mode and Ask AI."),
            ("Priya Nair", "All mandatory screens are finalized; only responsive polish on tablet split-panel breakpoints remains."),
            ("Daniel Kim", "What about error states when the backend is unreachable or returns a 404 for a deleted meeting?"),
            ("Priya Nair", "We added clean EmptyState and ErrorState components with a 'Back to Meetings' or 'Retry' button."),
            ("Aarav Mehta", "And all API errors return consistent JSON `{ detail: string }` messages that our frontend toast system surfaces directly."),
            ("Marcus Vance", "Let's check schedule confidence: are we on track for full end-to-end verification tomorrow?"),
            ("Aarav Mehta", "Yes, backend tests and Next.js production build checks are both automated."),
            ("Komal Garg", "What about cross-browser layout testing on Safari and Chrome?"),
            ("Priya Nair", "Flex and grid containers have `min-h-0` and `overflow-y-auto` set carefully so Safari doesn't collapse scrollable transcript panels."),
            ("Marcus Vance", "Classic Safari flexbox gotcha—glad you caught it."),
            ("Daniel Kim", "Do we have any database migration risks if we add tags or comments later?"),
            ("Aarav Mehta", "SQLAlchemy `create_all` creates any missing tables idempotently on startup without touching existing data."),
            ("Marcus Vance", "Let's review open blockers: any dependencies waiting on external teams?"),
            ("Komal Garg", "None—our deterministic summary and local Ask AI retrieval run with zero external API dependencies."),
            ("Daniel Kim", "And if an OpenAI key is configured, it upgrades seamlessly without code changes."),
            ("Marcus Vance", "Let's log our updated risk ratings and assign final pre-launch sign-off tasks."),
            ("Priya Nair", "I'll run a full Lighthouse accessibility check on the dashboard and detail pages."),
            ("Aarav Mehta", "I'll run a clean-database seed and verify zero duplicate rows on double-seed."),
            ("Komal Garg", "And I'll walk through the end-to-end demo script from upload to delete."),
            ("Marcus Vance", "Great work team. Risk review adjourned!"),
        ],
        "summary": {
            "overview": "Reviewed Q4 launch readiness across four tracked risks—unstructured transcript parsing, 2x playback scroll jitter, cloud SQLite persistence, and scope discipline—confirming mitigations are in place.",
            "key_takeaways": [
                "Multi-pattern parser handles timestamped, speaker-prefixed, and plain paragraph inputs.",
                "Debouncing scrollIntoView on activeSegmentId change eliminated 2x playback scroll jitter.",
                "Startup idempotent seeding + persistent disk config protects cloud deployments.",
            ],
            "topics_discussed": [
                {"topic": "Transcript Parsing & Playback Stability", "summary": "Verified 0.5x–2x playback and Safari flex scroll behavior."},
                {"topic": "Cloud Persistence & Error States", "summary": "Reviewed Render disk config, cold-start retries, and consistent API errors."},
                {"topic": "Pre-Launch Sign-Off", "summary": "Assigned Lighthouse check, idempotent seed test, and demo walkthrough."},
            ],
            "decisions_made": [
                "Keep mandatory workflows locked ahead of bonus polish.",
                "Document persistent disk and ephemeral auto-seed behavior in README.",
                "Require end-to-end demo walkthrough before final release.",
            ],
        },
        "action_items": [
            ("Verify idempotent seed.py on double execution", "Ensure row counts stay identical on rerun.", "Aarav Mehta", 1, "high", "completed"),
            ("Run accessibility & responsive audit on detail view", "Check 375px, 768px, and 1280px viewports.", "Priya Nair", 2, "high", "in_progress"),
            ("Execute full demo walkthrough script", "Test library, search, player sync, action items, upload, delete.", "Komal Garg", 2, "high", "pending"),
            ("Document persistent SQLite deployment instructions", "Cover Render disk mount and Vercel CORS.", "Daniel Kim", 3, "medium", "completed"),
        ],
        "comments": [],
    },
    {
        "title": "Design Review",
        "days_ago": 10,
        "hour": 13,
        "source_type": "google_meet",
        "host_name": "Priya Nair",
        "description": "UI/UX critique of Fireflies-inspired workspace layout, typography hierarchy, split-panel detail view, and modal interactions.",
        "participants": ["Priya Nair", "Komal Garg", "Elena Rostova", "Marcus Vance"],
        "tags": ["Design", "Product"],
        "turns": [
            ("Priya Nair", "Welcome to the Design Review! Today we're finalizing visual polish across the sidebar shell, Meetings Library, and split-panel detail view."),
            ("Komal Garg", "Our top design goal is capturing Fireflies' crisp productivity feel—clean white cards, subtle gray borders, and restrained indigo accents."),
            ("Elena Rostova", "I love that we avoided heavy gradients or rainbow metric cards. Everything feels calm and scannable."),
            ("Priya Nair", "Let's inspect the sidebar first: workspace logo at top, Meetings as the active section, followed by Upcoming, Recordings, Playlists, Channels, Search, and Settings."),
            ("Marcus Vance", "On mobile viewports below 1024px, does the sidebar collapse into a slide-over drawer?"),
            ("Priya Nair", "Yes, a hamburger toggle in the top bar opens a crisp drawer with a backdrop overlay, and pressing Escape closes it."),
            ("Komal Garg", "What about the stat cards at the top of the Meetings Library?"),
            ("Priya Nair", "Four compact cards: Total Meetings, Recording Hours, Participants, and 7-Day Activity—each with a soft indigo icon badge and real DB numbers."),
            ("Elena Rostova", "And the meetings table rows look super clean—avatar stack on the right, source badge like Zoom or Meet, duration, and action item count pill."),
            ("Priya Nair", "Clicking anywhere on a row navigates straight to the Meeting Detail page, while the three-dot menu offers Edit Metadata, Export, and Delete."),
            ("Marcus Vance", "Let's check the Meeting Detail page layout on desktop versus laptop and mobile."),
            ("Priya Nair", "On desktop, it's a split-panel workspace: left side holds the sticky audio player and interactive transcript; right side holds Summary, Action Items, and Ask AI tabs."),
            ("Komal Garg", "And on mobile or narrow tablets, they stack cleanly with tab switching so the transcript never gets squished into a 250px column."),
            ("Priya Nair", "Exactly. Also notice the active transcript segment: soft indigo tint, left accent bar, and bold timestamp chip so your eyes lock onto who is speaking."),
            ("Elena Rostova", "Can we show speaker initials in colored circular avatars matching their participant color from the database?"),
            ("Priya Nair", "Already wired—each speaker gets a consistent deterministic color across the avatar stack and transcript bubbles."),
            ("Marcus Vance", "How do modals behave? Let's verify consistency across New Meeting, Upload Transcript, Edit Meeting, and Delete Confirm."),
            ("Priya Nair", "All modals share one reusable `Modal` primitive with Escape-key close, overlay click close, and accessible focus framing."),
            ("Komal Garg", "And let's make sure the Toast notification appears in the bottom-right corner with clear green checkmarks for success and red alerts for errors."),
            ("Elena Rostova", "What about the Coming Soon pages for Upcoming Meetings, Recordings, Playlists, Channels, and Integrations?"),
            ("Priya Nair", "Instead of dead 404 links, each renders a polished SaaS preview card explaining upcoming capabilities like live bot auto-join and CRM sync."),
            ("Marcus Vance", "Do we have dark mode token support ready if users toggle it in the header?"),
            ("Priya Nair", "Yes, clean slate-900/950 surfaces with subtle slate-800 borders—no harsh pure black."),
            ("Komal Garg", "Let's double-check contrast ratios on secondary timestamps and muted helper labels."),
            ("Priya Nair", "I bumped muted text from slate-400 to slate-500 on white backgrounds so everything clears WCAG AA contrast."),
            ("Elena Rostova", "Love that attention to detail. Are empty states illustrated cleanly if search returns zero matches?"),
            ("Priya Nair", "Yes, `EmptyState` includes a 'Clear filters' button so users never get stuck."),
            ("Komal Garg", "Everything looks cohesive and ready for implementation. Great job Priya!"),
            ("Elena Rostova", "Agreed, the split-panel workspace is super intuitive even for first-time users."),
            ("Marcus Vance", "Let's ship these component tokens into main today and verify the build."),
            ("Priya Nair", "Thanks everyone—shipping the final component tokens now."),
        ],
        "summary": {
            "overview": "Finalized the Fireflies-inspired UI system: clean white/slate surfaces with restrained indigo accents, responsive collapsible sidebar, split-panel detail view, unified modal primitive, and WCAG AA contrast.",
            "key_takeaways": [
                "Desktop detail view uses a balanced split-panel (player + transcript left, summary/actions/AI right) stacking on mobile.",
                "Reusable Modal and ConfirmDialog primitives handle Esc and backdrop dismissal uniformly.",
                "Muted text adjusted to slate-500 for WCAG AA contrast; polished Coming Soon previews replace dead links.",
            ],
            "topics_discussed": [
                {"topic": "Navigation & Library Cards", "summary": "Reviewed collapsible sidebar, 4 computed stat cards, and interactive table rows."},
                {"topic": "Detail Split-Panel & Sync UI", "summary": "Aligned on active transcript highlight, speaker avatars, and chapter pills."},
                {"topic": "Accessibility & States", "summary": "Verified Esc dismissal, toast feedback, dark mode tokens, and empty states."},
            ],
            "decisions_made": [
                "Standardize all dialogs on a single Modal component with Esc and overlay close.",
                "Use slate-500 minimum for muted labels on light surfaces.",
                "Include Coming Soon previews for out-of-scope sidebar modules.",
            ],
        },
        "action_items": [
            ("Update muted label tokens to slate-500", "Ensure WCAG AA contrast across timestamps and subtitles.", "Priya Nair", 1, "medium", "completed"),
            ("Build Coming Soon preview views for sidebar routes", "Cover Upcoming, Recordings, Playlists, Channels, Settings.", "Priya Nair", 2, "low", "completed"),
            ("Add dark mode theme toggle in TopBar", "Persist preference in localStorage.", "Komal Garg", 3, "low", "pending"),
        ],
        "comments": [],
    },
    {
        "title": "Business Development Meeting",
        "days_ago": 12,
        "hour": 16,
        "source_type": "teams",
        "host_name": "Liam O'Connor",
        "description": "Strategic partnership pipeline review, CRM integration requirements, co-selling motion, and Q1 enterprise targets.",
        "participants": ["Liam O'Connor", "Elena Rostova", "Sofia Alvarez", "Komal Garg"],
        "tags": ["Strategy", "Customer"],
        "turns": [
            ("Liam O'Connor", "Thanks for joining our Business Development Meeting. Let's review our Q1 partner pipeline and enterprise co-selling priorities."),
            ("Elena Rostova", "We currently have four active partnership conversations: two consulting agencies and two B2B SaaS productivity platforms."),
            ("Liam O'Connor", "The consulting agencies are particularly interested in white-glove onboarding for their client advisory teams."),
            ("Sofia Alvarez", "From Customer Success, agencies love tagging meetings by client name and exporting clean Markdown recaps right after discovery calls."),
            ("Komal Garg", "That's a great insight—our tag filter in the Meetings Library works really well as lightweight client grouping."),
            ("Liam O'Connor", "What technical integrations do partners ask for most frequently during evaluation?"),
            ("Komal Garg", "Number one is HubSpot and Salesforce CRM sync for pushing action items, followed by Slack channel summaries."),
            ("Elena Rostova", "Both are slated for our upcoming Integrations wave; in the meantime, Markdown exports and REST API endpoints let technical partners prototype quickly."),
            ("Sofia Alvarez", "Let's check revenue share terms proposed by Northstar Advisory."),
            ("Liam O'Connor", "Northstar proposed a 20 percent referral share for the first 12 months on annual team contracts above 15 seats."),
            ("Elena Rostova", "That aligns with our standard partner tier—let's send over the draft partner agreement on Monday."),
            ("Komal Garg", "Before signing, do they need sandbox workspace credentials for their sales engineers?"),
            ("Liam O'Connor", "Yes, giving them a pre-seeded demo workspace with realistic meetings lets their reps demo in five minutes."),
            ("Sofia Alvarez", "Having realistic 30-segment meetings like Sprint Planning and Client Onboarding preloaded is huge for partner enablement."),
            ("Elena Rostova", "Let's also prepare a two-page partner co-marketing kit with product screenshots and ROI stats."),
            ("Liam O'Connor", "What ROI stat resonates most with enterprise buyers?"),
            ("Sofia Alvarez", "Teams report saving 4.5 hours per manager per week on meeting recaps and follow-up tracking."),
            ("Komal Garg", "Let's highlight that alongside instant transcript search and decision extraction."),
            ("Liam O'Connor", "Next item: enterprise pilot with Meridian Health—they want SOC2 overview and clear data deletion guarantees."),
            ("Sofia Alvarez", "I'll loop in Daniel to join next Thursday's technical discovery call with Meridian's security lead."),
            ("Elena Rostova", "How many seats is Meridian Health scoping for Phase 1?"),
            ("Liam O'Connor", "Forty-five seats across Product, Compliance, and Clinical Operations, expanding to 150 in Q2."),
            ("Komal Garg", "Awesome—let's track Meridian closely and make sure any feedback on action item filtering flows back to Product."),
            ("Sofia Alvarez", "Will do. Anything else on co-selling incentives for our internal AE team?"),
            ("Liam O'Connor", "Reps get full quota credit on partner-sourced deals, which keeps everyone aligned."),
            ("Elena Rostova", "Clean structure. Let's review signed partner agreements at next month's BD sync."),
            ("Komal Garg", "Thanks everyone—have a great rest of the afternoon!"),
            ("Liam O'Connor", "Thanks all, talk soon!"),
            ("Sofia Alvarez", "Bye everyone!"),
            ("Elena Rostova", "See you next week!"),
        ],
        "summary": {
            "overview": "Reviewed agency and SaaS partnership opportunities, approved Northstar Advisory's 20% referral terms, scoped Meridian Health's 45-seat enterprise pilot, and prioritized partner demo enablement.",
            "key_takeaways": [
                "Approved 20% 12-month referral share for Northstar Advisory on 15+ seat annual contracts.",
                "Meridian Health scoping 45-seat Phase 1 pilot with technical security discovery next Thursday.",
                "Pre-seeded workspaces and Markdown exports accelerate partner sales demos.",
            ],
            "topics_discussed": [
                {"topic": "Northstar Advisory Partnership", "summary": "Agreed on 20% referral terms and pre-seeded sandbox demo environment."},
                {"topic": "Meridian Health Enterprise Pilot", "summary": "Scoped 45 seats and scheduled security review with Solutions Architecture."},
                {"topic": "Partner Enablement Kit", "summary": "Planned 2-page co-marketing brief highlighting 4.5 hrs/week saved."},
            ],
            "decisions_made": [
                "Send Northstar Advisory partner agreement on Monday at 20% referral tier.",
                "Assign Solutions Architecture to Thursday's Meridian Health security call.",
                "Package pre-seeded demo workspace for partner sales engineers.",
            ],
        },
        "action_items": [
            ("Send Northstar Advisory draft partner agreement", "Include 20% referral tier for 15+ seat annual deals.", "Liam O'Connor", 2, "high", "pending"),
            ("Assemble 2-page partner co-marketing kit", "Include ROI metrics and product workflow highlights.", "Elena Rostova", 5, "medium", "in_progress"),
            ("Prep Meridian Health security discovery call", "Brief Daniel Kim on SOC2 and deletion requirements.", "Sofia Alvarez", 3, "high", "completed"),
        ],
        "comments": [],
    },
]


def seed_database(db: Session) -> dict:
    # 1. Idempotently upsert participants
    participant_map: dict[str, Participant] = {}
    for name, email, role, color in PARTICIPANTS_DATA:
        existing = db.scalar(select(Participant).where(func.lower(Participant.name) == name.lower()))
        if not existing:
            existing = Participant(name=name, email=email, role=role, avatar_color=color)
            db.add(existing)
            db.flush()
        participant_map[name] = existing

    # 2. Idempotently upsert tags
    tag_map: dict[str, Tag] = {}
    for name, color in TAG_DATA:
        existing = db.scalar(select(Tag).where(func.lower(Tag.name) == name.lower()))
        if not existing:
            existing = Tag(name=name, color=color)
            db.add(existing)
            db.flush()
        tag_map[name] = existing

    created_count = 0
    now = datetime.now(timezone.utc)

    for m_data in MEETINGS_SEED:
        existing_meeting = db.scalar(
            select(Meeting).where(Meeting.title == m_data["title"])
        )
        if existing_meeting:
            continue

        turns = m_data["turns"]
        segments = _build_segments(turns, avg_gap=64)
        total_duration = int(segments[-1]["end_time"] + 15)

        meeting_dt = (now - timedelta(days=m_data["days_ago"])).replace(
            hour=m_data["hour"], minute=0, second=0, microsecond=0
        )

        meeting = Meeting(
            title=m_data["title"],
            meeting_date=meeting_dt,
            duration_seconds=total_duration,
            source_type=m_data["source_type"],
            status="completed",
            host_name=m_data["host_name"],
            description=m_data["description"],
        )
        db.add(meeting)
        db.flush()

        for p_name in m_data["participants"]:
            p = participant_map[p_name]
            db.add(MeetingParticipant(meeting_id=meeting.id, participant_id=p.id, speaker_label=p.name))

        for t_name in m_data["tags"]:
            t = tag_map[t_name]
            db.add(MeetingTag(meeting_id=meeting.id, tag_id=t.id))

        for seg in segments:
            speaker = participant_map.get(seg["speaker_name"])
            db.add(
                TranscriptSegment(
                    meeting_id=meeting.id,
                    participant_id=speaker.id if speaker else None,
                    speaker_name=seg["speaker_name"],
                    segment_order=seg["segment_order"],
                    start_time=seg["start_time"],
                    end_time=seg["end_time"],
                    text=seg["text"],
                )
            )

        # Build chapters aligned directly to actual segment timestamps
        chunk_size = max(1, len(segments) // 4)
        chapters = []
        topics = m_data["summary"]["topics_discussed"]
        for idx in range(0, len(segments), chunk_size):
            chunk = segments[idx : idx + chunk_size]
            topic_idx = min(len(chapters), len(topics) - 1)
            chapter_info = topics[topic_idx]
            chapters.append(
                {
                    "title": chapter_info["topic"],
                    "start_time": chunk[0]["start_time"],
                    "end_time": chunk[-1]["end_time"],
                    "summary": chapter_info["summary"],
                }
            )
            if len(chapters) == 4:
                chapters[-1]["end_time"] = segments[-1]["end_time"]
                break

        db.add(
            MeetingSummary(
                meeting_id=meeting.id,
                overview=m_data["summary"]["overview"],
                key_takeaways=m_data["summary"]["key_takeaways"],
                topics_discussed=m_data["summary"]["topics_discussed"],
                decisions_made=m_data["summary"]["decisions_made"],
                chapters=chapters,
                generated_by="seeded",
            )
        )

        for title, desc, assignee, due_days, priority, status in m_data["action_items"]:
            p = participant_map.get(assignee)
            db.add(
                ActionItem(
                    meeting_id=meeting.id,
                    assignee_id=p.id if p else None,
                    assignee_name=assignee,
                    title=title,
                    description=desc,
                    due_date=date.today() + timedelta(days=due_days),
                    priority=priority,
                    status=status,
                )
            )

        for author, content, highlight in m_data.get("comments", []):
            db.add(
                Comment(
                    meeting_id=meeting.id,
                    segment_id=None,
                    author_name=author,
                    content=content,
                    highlight_text=highlight,
                )
            )

        created_count += 1

    db.commit()
    return {"created_meetings": created_count}


if __name__ == "__main__":
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as session:
        result = seed_database(session)
        print(f"Seed complete: {result}")

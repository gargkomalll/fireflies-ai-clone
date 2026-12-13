# Engineering & Architecture Decisions

## 1. Relational Normalization vs. JSON Columns
- **Normalized tables (`meetings`, `participants`, `meeting_participants`, `transcript_segments`, `action_items`, `comments`, `tags`, `meeting_tags`)**: Transcript segments and action items are frequently filtered, searched (`ILIKE`), paginated, sorted, and individually mutated (e.g., toggling action-item status or searching quotes). Normalizing them with composite indexes (`(meeting_id, segment_order)` and `(meeting_id, status)`) keeps queries fast and clean.
- **JSON columns (`meeting_summaries`)**: `key_takeaways`, `topics_discussed`, `decisions_made`, and `chapters` are read and regenerated atomically per meeting, so storing them as structured JSON columns avoids unnecessary join overhead while preserving a strict 1:1 foreign-key relationship with `meetings`.

## 2. API Design & Layer Separation
- Routes (`app/routes/`) remain thin HTTP adapters responsible only for request parsing, Pydantic validation, status codes, and dependency injection.
- Business logic lives in `app/services/` (`meeting_service.py`, `summary_service.py`) and parsing lives in `app/utils/parsers.py`, making parsers and summary generation unit-testable in isolation.
- Errors consistently return structured JSON `{ "detail": "..." }` with standard HTTP codes (`400` invalid upload, `404` missing resource, `422` schema validation).

## 3. Player & Transcript Synchronization
- A single React hook (`useMeetingPlayer`) serves as the sole source of truth for `currentTime`, `isPlaying`, `playbackRate`, and `activeSegmentId`.
- Simulated playback tracks elapsed `performance.now()` deltas scaled by `playbackRate` (`0.5x`–`2x`), eliminating timer drift.
- Clicking a transcript row, search match, AskFred citation, or summary chapter calls `seekTo(start_time)`, updating `currentTime` once and propagating highlights and `scrollIntoView` cleanly across all views. An `Auto-scroll` toggle prevents fighting the user if they manually scroll ahead during playback.

## 4. Zero-Dependency Summary & Ask AI Fallback
- `generate_meeting_summary` and `answer_meeting_question` optionally call Gemini when `GEMINI_API_KEY` is provided, but default to deterministic keyword/cue extraction and timestamped chapter chunking. This guarantees 100% reliability in offline tests, local grading, and zero-key deployments.

## 5. SQLite Persistence & Cascade Integrity
- SQLite leaves foreign-key constraints disabled by default on new connections. We attach a SQLAlchemy `connect` listener executing `PRAGMA foreign_keys=ON` so `ON DELETE CASCADE` reliably removes child segments, summaries, action items, comments, and tag links whenever a meeting is deleted.
- Startup runs `Base.metadata.create_all` and triggers `seed_database` only when `meetings` count is `0`, ensuring idempotency across restarts while supporting ephemeral free-tier hosts if a persistent disk is unavailable.

import json
import re
from dataclasses import dataclass

MAX_UPLOAD_BYTES = 5 * 1024 * 1024  # 5 MB
ALLOWED_EXTENSIONS = {".txt", ".vtt", ".json"}

AVATAR_PALETTE = [
    "#6366f1",
    "#8b5cf6",
    "#0ea5e9",
    "#10b981",
    "#f59e0b",
    "#ec4899",
    "#14b8a6",
    "#ef4444",
]


@dataclass
class ParsedSegment:
    speaker_name: str
    start_time: float
    end_time: float
    text: str


@dataclass
class ParsedTranscriptResult:
    segments: list[ParsedSegment]
    duration_seconds: int
    participants: list[str]
    suggested_title: str | None = None


def pick_avatar_color(name: str) -> str:
    idx = sum(ord(ch) for ch in name.strip()) % len(AVATAR_PALETTE)
    return AVATAR_PALETTE[idx]


def parse_timestamp_to_seconds(ts: str) -> float:
    ts = ts.strip().replace(",", ".")
    parts = ts.split(":")
    try:
        if len(parts) == 3:
            h, m, s = float(parts[0]), float(parts[1]), float(parts[2])
            return round(h * 3600 + m * 60 + s, 2)
        if len(parts) == 2:
            m, s = float(parts[0]), float(parts[1])
            return round(m * 60 + s, 2)
        return round(float(parts[0]), 2)
    except ValueError:
        return 0.0


def _estimate_duration(text: str) -> float:
    words = max(len(text.split()), 3)
    return round(max(4.0, min(45.0, words * 0.45)), 2)


def _normalize_speaker(raw: str | None) -> str:
    if not raw:
        return "Speaker 1"
    cleaned = re.sub(r"\s+", " ", raw).strip(" :-[]()")
    return cleaned[:120] if cleaned else "Speaker 1"


def parse_txt_transcript(content: str) -> ParsedTranscriptResult:
    cleaned = content.lstrip("\ufeff")
    lines = [line.strip() for line in cleaned.splitlines() if line.strip()]
    segments: list[ParsedSegment] = []
    current_cursor = 0.0

    # Strict bracketed timestamp + speaker: [00:00:05] Sarah Chen: Good morning
    strict_bracket_re = re.compile(r"^\[(\d{1,2}:\d{2}(?::\d{2})?)\]\s*([^:]+):\s*(.+)$")
    # Flexible patterns: [00:15] Alice: Hello OR 01:23 - Bob: Hi OR (00:01:10) Carol: Test
    ts_speaker_re = re.compile(
        r"^[\[\(]?(\d{1,2}:\d{2}(?::\d{2})?(?:[.,]\d{1,3})?)[\]\)]?\s*[-–]?\s*([^:]{1,60}):\s*(.+)$"
    )
    # Matches: [00:15] Some text without explicit speaker
    ts_only_re = re.compile(
        r"^[\[\(]?(\d{1,2}:\d{2}(?::\d{2})?(?:[.,]\d{1,3})?)[\]\)]?\s*[-–]?\s*(.+)$"
    )
    # Matches: Alice: Hello world
    speaker_only_re = re.compile(r"^([A-Za-z][A-Za-z0-9 ._-]{0,50}):\s+(.+)$")

    for line in lines:
        m1 = strict_bracket_re.match(line) or ts_speaker_re.match(line)
        if m1:
            start = parse_timestamp_to_seconds(m1.group(1))
            speaker = _normalize_speaker(m1.group(2))
            text = m1.group(3).strip()
            if start < current_cursor and segments:
                start = current_cursor
            dur = _estimate_duration(text)
            end = round(start + dur, 2)
            segments.append(ParsedSegment(speaker, start, end, text))
            current_cursor = end
            continue

        m2 = ts_only_re.match(line)
        if m2:
            start = parse_timestamp_to_seconds(m2.group(1))
            text = m2.group(2).strip()
            if start < current_cursor and segments:
                start = current_cursor
            dur = _estimate_duration(text)
            end = round(start + dur, 2)
            segments.append(ParsedSegment("Speaker 1", start, end, text))
            current_cursor = end
            continue

        m3 = speaker_only_re.match(line)
        if m3:
            speaker = _normalize_speaker(m3.group(1))
            text = m3.group(2).strip()
            start = round(current_cursor, 2)
            dur = _estimate_duration(text)
            end = round(start + dur, 2)
            segments.append(ParsedSegment(speaker, start, end, text))
            current_cursor = end
            continue

        # Fallback: append or create segment
        start = round(current_cursor, 2)
        dur = _estimate_duration(line)
        end = round(start + dur, 2)
        speaker = segments[-1].speaker_name if segments else "Speaker 1"
        segments.append(ParsedSegment(speaker, start, end, line))
        current_cursor = end

    # Fix end_time of each segment so it does not exceed the next segment's start_time if timestamps were explicit
    for i in range(len(segments) - 1):
        if segments[i + 1].start_time > segments[i].start_time:
            segments[i].end_time = min(segments[i].end_time, segments[i + 1].start_time)
        if segments[i].end_time <= segments[i].start_time:
            segments[i].end_time = round(segments[i].start_time + 2.0, 2)

    total_duration = int(max((s.end_time for s in segments), default=60))
    participants = list(dict.fromkeys(s.speaker_name for s in segments))
    return ParsedTranscriptResult(segments=segments, duration_seconds=max(60, total_duration), participants=participants)


def parse_vtt_transcript(content: str) -> ParsedTranscriptResult:
    blocks = re.split(r"\r?\n\r?\n+", content.strip())
    segments: list[ParsedSegment] = []
    cue_re = re.compile(
        r"(\d{1,2}:\d{2}(?::\d{2})?[.,]\d{3})\s*-->\s*(\d{1,2}:\d{2}(?::\d{2})?[.,]\d{3})"
    )
    voice_tag_re = re.compile(r"^<v\s+([^>]+)>(.+?)(?:</v>)?$", re.DOTALL)
    speaker_prefix_re = re.compile(r"^([A-Za-z][A-Za-z0-9 ._-]{0,50}):\s+(.+)$", re.DOTALL)

    for block in blocks:
        lines = [l.strip() for l in block.splitlines() if l.strip()]
        if not lines or lines[0].upper().startswith("WEBVTT") or lines[0].upper().startswith("NOTE"):
            continue
        cue_idx = next((idx for idx, l in enumerate(lines) if cue_re.search(l)), None)
        if cue_idx is None:
            continue
        m = cue_re.search(lines[cue_idx])
        if not m:
            continue
        start = parse_timestamp_to_seconds(m.group(1))
        end = max(start + 1.0, parse_timestamp_to_seconds(m.group(2)))
        body = " ".join(lines[cue_idx + 1 :]).strip()
        if not body:
            continue

        speaker = "Speaker 1"
        vm = voice_tag_re.match(body)
        if vm:
            speaker = _normalize_speaker(vm.group(1))
            body = re.sub(r"<[^>]+>", "", vm.group(2)).strip()
        else:
            body = re.sub(r"<[^>]+>", "", body).strip()
            sm = speaker_prefix_re.match(body)
            if sm:
                speaker = _normalize_speaker(sm.group(1))
                body = sm.group(2).strip()

        segments.append(ParsedSegment(speaker, start, end, body))

    if not segments:
        return parse_txt_transcript(content)

    total_duration = int(max((s.end_time for s in segments), default=60))
    participants = list(dict.fromkeys(s.speaker_name for s in segments))
    return ParsedTranscriptResult(segments=segments, duration_seconds=max(60, total_duration), participants=participants)


def parse_json_transcript(content: str) -> ParsedTranscriptResult:
    try:
        data = json.loads(content)
    except json.JSONDecodeError as exc:
        raise ValueError(f"Malformed JSON file: {exc.msg}") from exc
    suggested_title: str | None = None
    raw_items: list = []

    if isinstance(data, list):
        raw_items = data
    elif isinstance(data, dict):
        suggested_title = data.get("title")
        raw_items = data.get("segments") or data.get("transcript") or data.get("utterances") or []
    else:
        raise ValueError("JSON transcript must be an array of segments or an object with a 'segments' array.")

    if not isinstance(raw_items, list) or not raw_items:
        raise ValueError("JSON transcript contains no segments.")

    segments: list[ParsedSegment] = []
    cursor = 0.0
    for item in raw_items:
        if not isinstance(item, dict):
            continue
        text = str(item.get("text") or item.get("content") or item.get("utterance") or "").strip()
        if not text:
            continue
        speaker = _normalize_speaker(
            item.get("speaker_name") or item.get("speaker") or item.get("name") or "Speaker 1"
        )
        raw_start = item.get("start_time", item.get("start", item.get("timestamp")))
        if isinstance(raw_start, (int, float)):
            start = float(raw_start)
        elif isinstance(raw_start, str):
            start = parse_timestamp_to_seconds(raw_start)
        else:
            start = cursor

        raw_end = item.get("end_time", item.get("end"))
        if isinstance(raw_end, (int, float)):
            end = float(raw_end)
        elif isinstance(raw_end, str):
            end = parse_timestamp_to_seconds(raw_end)
        else:
            end = round(start + _estimate_duration(text), 2)

        if end <= start:
            end = round(start + _estimate_duration(text), 2)
        segments.append(ParsedSegment(speaker, round(start, 2), round(end, 2), text))
        cursor = end

    if not segments:
        raise ValueError("No valid transcript segments found in JSON.")

    total_duration = int(max((s.end_time for s in segments), default=60))
    participants = list(dict.fromkeys(s.speaker_name for s in segments))
    return ParsedTranscriptResult(
        segments=segments,
        duration_seconds=max(60, total_duration),
        participants=participants,
        suggested_title=suggested_title,
    )


def parse_transcript_content(filename: str, raw_bytes: bytes) -> ParsedTranscriptResult:
    if len(raw_bytes) > MAX_UPLOAD_BYTES:
        raise ValueError("File exceeds maximum allowed size of 5 MB.")
    if len(raw_bytes) == 0:
        raise ValueError("Uploaded file is empty.")

    lower = filename.lower()
    ext = "." + lower.rsplit(".", 1)[-1] if "." in lower else ""
    if ext not in ALLOWED_EXTENSIONS:
        raise ValueError("Unsupported file type. Allowed formats: .txt, .vtt, .json")

    try:
        text = raw_bytes.decode("utf-8")
    except UnicodeDecodeError:
        text = raw_bytes.decode("latin-1")

    if ext == ".vtt":
        result = parse_vtt_transcript(text)
    elif ext == ".json":
        result = parse_json_transcript(text)
    else:
        result = parse_txt_transcript(text)

    if not result.segments:
        raise ValueError("Could not extract any transcript segments from the file.")
    return result

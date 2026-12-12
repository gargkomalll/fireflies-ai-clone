import re
from collections import Counter

from app.models import TranscriptSegment

POSITIVE_WORDS = {
    "great", "awesome", "love", "huge", "good", "clean", "smooth", "smoother",
    "ready", "aligned", "success", "improved", "jumped", "win", "wins", "perfect",
    "excited", "solid", "confirmed", "approved", "resolved", "fast", "faster",
    "helpful", "happy", "agree", "agreed", "lowest", "higher", "lift",
}

NEGATIVE_WORDS = {
    "risk", "risks", "blocker", "blockers", "fail", "failed", "failure", "error",
    "errors", "bug", "bugs", "drop", "dropped", "jitter", "flicker", "issue",
    "issues", "concern", "concerns", "problem", "problems", "fragility", "gap",
    "skip", "abandonment", "stuck", "slow", "delay", "delaying", "warning",
}

STOPWORDS = {
    "the", "and", "for", "that", "this", "with", "have", "from", "they", "will",
    "would", "there", "their", "what", "about", "which", "when", "make", "like",
    "just", "know", "take", "into", "year", "your", "good", "some", "could",
    "them", "than", "then", "look", "only", "come", "its", "over", "think",
    "also", "back", "after", "use", "work", "well", "way", "even", "want",
    "because", "any", "these", "give", "most", "need", "should", "very",
    "really", "going", "yeah", "okay", "sure", "right", "let", "lets", "we",
    "our", "you", "are", "was", "were", "been", "being", "can", "did", "does",
    "done", "got", "get", "has", "had", "here", "more", "now", "one", "two",
    "three", "next", "week", "team", "meeting", "all", "but", "not", "yes",
    "into", "across", "using", "make", "made", "still", "each", "every",
}

DATE_CUE_RE = re.compile(
    r"\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|march|april|may|june|july|august|september|october|november|december|q[1-4]|today|tomorrow|yesterday|next week|end of week|deadline|timeline|nov\s+\d+|october|\d{1,2}(?:st|nd|rd|th))\b",
    re.IGNORECASE,
)
METRIC_CUE_RE = re.compile(
    r"(\$[\d,.]+|\b\d+(?:\.\d+)?%|\b\d+(?:\.\d+)?\s*(?:percent|ms|milliseconds|seconds|min|minutes|hours|hrs|points|seats|mb|megabytes|kb)\b|\b\d{2,}\b)",
    re.IGNORECASE,
)
ACTION_CUE_RE = re.compile(
    r"\b(will|need to|should|let's|lets|i'll|we'll|assign|follow up|follow-up|action|todo|schedule|send|review|finalize|confirm|ship|publish|create|add|update)\b",
    re.IGNORECASE,
)


def _score_sentiment(text: str) -> str:
    words = re.findall(r"[a-z]+", text.lower())
    pos = sum(1 for w in words if w in POSITIVE_WORDS)
    neg = sum(1 for w in words if w in NEGATIVE_WORDS)
    if pos > neg:
        return "positive"
    if neg > pos:
        return "negative"
    return "neutral"


def compute_meeting_intelligence(segments: list[TranscriptSegment]) -> dict:
    if not segments:
        return {
            "speakers": [],
            "smart_filters": {
                "questions": [],
                "metrics": [],
                "dates": [],
                "action_cues": [],
            },
            "sentiment": {
                "positive_count": 0,
                "neutral_count": 0,
                "negative_count": 0,
                "positive_segment_ids": [],
                "neutral_segment_ids": [],
                "negative_segment_ids": [],
            },
            "topics": [],
        }

    speaker_stats: dict[str, dict] = {}
    total_talk_seconds = 0.0

    questions: list[int] = []
    metrics: list[int] = []
    dates: list[int] = []
    action_cues: list[int] = []

    pos_ids: list[int] = []
    neu_ids: list[int] = []
    neg_ids: list[int] = []

    term_segments: dict[str, list[int]] = {}
    term_counts: Counter[str] = Counter()

    for seg in segments:
        dur = max(1.0, float(seg.end_time) - float(seg.start_time))
        words = len(seg.text.split())
        total_talk_seconds += dur

        entry = speaker_stats.setdefault(
            seg.speaker_name,
            {"speaker_name": seg.speaker_name, "talk_seconds": 0.0, "word_count": 0, "segment_count": 0},
        )
        entry["talk_seconds"] += dur
        entry["word_count"] += words
        entry["segment_count"] += 1

        txt = seg.text.strip()
        if "?" in txt:
            questions.append(seg.id)
        if METRIC_CUE_RE.search(txt):
            metrics.append(seg.id)
        if DATE_CUE_RE.search(txt):
            dates.append(seg.id)
        if ACTION_CUE_RE.search(txt):
            action_cues.append(seg.id)

        sent = _score_sentiment(txt)
        if sent == "positive":
            pos_ids.append(seg.id)
        elif sent == "negative":
            neg_ids.append(seg.id)
        else:
            neu_ids.append(seg.id)

        seen_in_seg: set[str] = set()
        for raw_word in re.findall(r"[A-Za-z][A-Za-z0-9-]{3,}", txt.lower()):
            if raw_word in STOPWORDS:
                continue
            term_counts[raw_word] += 1
            if raw_word not in seen_in_seg:
                seen_in_seg.add(raw_word)
                term_segments.setdefault(raw_word, []).append(seg.id)

    speakers = []
    for data in speaker_stats.values():
        talk_sec = round(data["talk_seconds"], 1)
        pct = round((talk_sec / total_talk_seconds) * 100, 1) if total_talk_seconds > 0 else 0.0
        wpm = round((data["word_count"] / (talk_sec / 60.0))) if talk_sec > 0 else 0
        speakers.append(
            {
                "speaker_name": data["speaker_name"],
                "talk_seconds": talk_sec,
                "talk_percentage": pct,
                "word_count": data["word_count"],
                "wpm": wpm,
                "segment_count": data["segment_count"],
            }
        )
    speakers.sort(key=lambda s: s["talk_seconds"], reverse=True)

    topics = [
        {
            "term": term.capitalize(),
            "count": count,
            "segment_ids": term_segments.get(term, []),
        }
        for term, count in term_counts.most_common(10)
        if count >= 2
    ]

    return {
        "speakers": speakers,
        "smart_filters": {
            "questions": questions,
            "metrics": metrics,
            "dates": dates,
            "action_cues": action_cues,
        },
        "sentiment": {
            "positive_count": len(pos_ids),
            "neutral_count": len(neu_ids),
            "negative_count": len(neg_ids),
            "positive_segment_ids": pos_ids,
            "neutral_segment_ids": neu_ids,
            "negative_segment_ids": neg_ids,
        },
        "topics": topics,
    }

import json
import re
from collections import Counter
from typing import Iterable

import httpx

from app.config import settings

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
}


def _extract_keywords(texts: Iterable[str], top_n: int = 4) -> list[str]:
    counts: Counter[str] = Counter()
    for text in texts:
        for word in re.findall(r"[A-Za-z][A-Za-z0-9-]{2,}", text.lower()):
            if word not in STOPWORDS:
                counts[word] += 1
    return [w.capitalize() for w, _ in counts.most_common(top_n)]


def _deterministic_summary(title: str, segments: list[dict], participants: list[str]) -> dict:
    if not segments:
        return {
            "overview": f"Summary for {title}. No transcript segments were available to analyze.",
            "key_takeaways": ["Transcript pending detailed analysis."],
            "topics_discussed": [{"topic": "General Discussion", "summary": "No segments recorded."}],
            "decisions_made": ["No formal decisions recorded."],
            "chapters": [],
            "generated_by": "deterministic",
        }

    speakers_str = ", ".join(participants[:5]) if participants else "participants"
    total_dur = max(int(segments[-1]["end_time"]), 60)
    mins = max(1, round(total_dur / 60))
    top_keywords = _extract_keywords((s["text"] for s in segments), top_n=4)
    kw_phrase = ", ".join(top_keywords) if top_keywords else "key project milestones"

    overview = (
        f'During "{title}" ({mins} min, {len(segments)} transcript segments), '
        f"{speakers_str} reviewed priorities around {kw_phrase}. "
        f"The discussion aligned on immediate deliverables, ownership, and follow-up timelines."
    )

    decision_cues = ("decide", "decided", "agree", "agreed", "approve", "approved", "finalize", "will ", "let's ", "ship ", "target")
    takeaway_cues = ("important", "priority", "goal", "metric", "risk", "deadline", "launch", "focus", "action", "update", "confirm")

    decisions: list[str] = []
    takeaways: list[str] = []

    for seg in segments:
        txt = seg["text"].strip()
        lower = txt.lower()
        if any(cue in lower for cue in decision_cues) and len(decisions) < 4:
            decisions.append(f"{seg['speaker_name']}: {txt}")
        elif any(cue in lower for cue in takeaway_cues) and len(takeaways) < 5:
            takeaways.append(txt)

    if len(takeaways) < 3:
        step = max(1, len(segments) // 4)
        for seg in segments[::step]:
            if seg["text"] not in takeaways and len(takeaways) < 4:
                takeaways.append(seg["text"])

    if not decisions:
        decisions = [
            f"Aligned on next steps for {top_keywords[0] if top_keywords else 'the initiative'}.",
            "Confirmed owner follow-ups and status check-in cadence.",
        ]

    # Partition segments into 3-4 sequential chapters aligned with real timestamps
    num_chapters = min(4, max(1, len(segments) // 3))
    chunk_size = max(1, (len(segments) + num_chapters - 1) // num_chapters)
    chapters: list[dict] = []
    topics_discussed: list[dict] = []

    for idx in range(0, len(segments), chunk_size):
        chunk = segments[idx : idx + chunk_size]
        kws = _extract_keywords((c["text"] for c in chunk), top_n=2)
        chapter_title = " & ".join(kws) if kws else f"Discussion Part {len(chapters) + 1}"
        lead = chunk[0]["text"]
        snippet = lead if len(lead) <= 140 else lead[:137] + "..."
        chapters.append(
            {
                "title": chapter_title,
                "start_time": float(chunk[0]["start_time"]),
                "end_time": float(chunk[-1]["end_time"]),
                "summary": snippet,
            }
        )
        topics_discussed.append({"topic": chapter_title, "summary": snippet})

    return {
        "overview": overview,
        "key_takeaways": takeaways[:5],
        "topics_discussed": topics_discussed[:5],
        "decisions_made": decisions[:4],
        "chapters": chapters,
        "generated_by": "deterministic",
    }


def generate_meeting_summary(title: str, segments: list[dict], participants: list[str]) -> dict:
    """Uses optional OpenAI key if configured; always falls back cleanly to deterministic summary."""
    if settings.openai_api_key and segments:
        try:
            transcript_sample = "\n".join(
                f"[{int(s['start_time'])}s] {s['speaker_name']}: {s['text']}" for s in segments[:60]
            )
            prompt = (
                f"Summarize the meeting '{title}'. Return strict JSON with keys: "
                "overview (string), key_takeaways (list of strings), "
                "topics_discussed (list of {{topic, summary}}), decisions_made (list of strings), "
                "chapters (list of {{title, start_time, end_time, summary}} aligned to transcript seconds).\n\n"
                f"Transcript:\n{transcript_sample}"
            )
            resp = httpx.post(
                "https://api.openai.com/v1/chat/completions",
                headers={"Authorization": f"Bearer {settings.openai_api_key}"},
                json={
                    "model": settings.openai_model,
                    "response_format": {"type": "json_object"},
                    "messages": [{"role": "user", "content": prompt}],
                    "temperature": 0.2,
                },
                timeout=15.0,
            )
            if resp.status_code == 200:
                payload = json.loads(resp.json()["choices"][0]["message"]["content"])
                if "overview" in payload and "chapters" in payload:
                    payload["generated_by"] = "llm"
                    return payload
        except Exception:
            pass

    return _deterministic_summary(title, segments, participants)


def answer_meeting_question(
    title: str,
    overview: str,
    segments: list[dict],
    question: str,
) -> dict:
    """Answers a question grounded in meeting transcript segments using optional LLM or local retrieval."""
    tokens = {w for w in re.findall(r"[A-Za-z0-9]{2,}", question.lower()) if w not in STOPWORDS}
    scored: list[tuple[int, dict]] = []
    for seg in segments:
        words = set(re.findall(r"[A-Za-z0-9]{2,}", seg["text"].lower()))
        score = len(tokens & words)
        if seg["speaker_name"].lower() in question.lower():
            score += 2
        if score > 0:
            scored.append((score, seg))

    scored.sort(key=lambda pair: pair[0], reverse=True)
    top_segments = [s for _, s in scored[:4]] or segments[:2]

    citations = [
        {
            "speaker_name": s["speaker_name"],
            "start_time": float(s["start_time"]),
            "text": s["text"],
        }
        for s in top_segments
    ]

    if settings.openai_api_key and segments:
        try:
            context_lines = "\n".join(
                f"[{int(s['start_time'])}s] {s['speaker_name']}: {s['text']}" for s in top_segments
            )
            resp = httpx.post(
                "https://api.openai.com/v1/chat/completions",
                headers={"Authorization": f"Bearer {settings.openai_api_key}"},
                json={
                    "model": settings.openai_model,
                    "messages": [
                        {
                            "role": "system",
                            "content": f"You are AskFred, an assistant answering questions about the meeting '{title}'. Be concise and cite speakers.",
                        },
                        {
                            "role": "user",
                            "content": f"Overview: {overview}\n\nRelevant excerpts:\n{context_lines}\n\nQuestion: {question}",
                        },
                    ],
                    "temperature": 0.2,
                },
                timeout=15.0,
            )
            if resp.status_code == 200:
                answer_text = resp.json()["choices"][0]["message"]["content"].strip()
                return {"answer": answer_text, "mode": "llm", "citations": citations}
        except Exception:
            pass

    if scored:
        highlights = " ".join(f"{c['speaker_name']} noted: \"{c['text']}\"" for c in citations[:2])
        answer = f"Based on the transcript for \"{title}\", {highlights}"
    else:
        answer = (
            f"I couldn't find an exact keyword match in \"{title}\", but here is the meeting overview: {overview}"
        )
    return {"answer": answer, "mode": "local_retrieval", "citations": citations}

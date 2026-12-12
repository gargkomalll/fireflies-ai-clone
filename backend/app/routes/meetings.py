from datetime import datetime, timezone
import math
from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile, status
from fastapi.responses import PlainTextResponse
from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from app.database import get_db
from app.models import (
    Comment,
    Meeting,
    MeetingParticipant,
    MeetingSummary,
    MeetingTag,
    Participant,
    Soundbite,
    Tag,
    TranscriptSegment,
)
from app.schemas import (
    AskAIRequest,
    AskAIResponse,
    CommentCreate,
    CommentOut,
    MeetingCreate,
    MeetingDetailOut,
    MeetingIntelligenceOut,
    MeetingSummaryOut,
    MeetingUpdate,
    PaginatedMeetingsResponse,
    SoundbiteCreate,
    SoundbiteOut,
    TagCreate,
    TagOut,
    TranscriptSearchResponse,
    TranscriptSegmentOut,
    TranscriptSegmentUpdate,
)
from app.services.intelligence_service import compute_meeting_intelligence
from app.services.meeting_service import (
    attach_transcript_and_summary,
    build_meetings_query,
    compute_stats,
    get_or_create_participant,
    get_or_create_tag,
    serialize_meeting_item,
    sync_meeting_participants,
    sync_meeting_tags,
)
from app.services.summary_service import answer_meeting_question, generate_meeting_summary
from app.utils.parsers import parse_transcript_content, parse_txt_transcript

router = APIRouter(prefix="/api/meetings", tags=["meetings"])


def _get_meeting_or_404(db: Session, meeting_id: int) -> Meeting:
    stmt = (
        select(Meeting)
        .where(Meeting.id == meeting_id)
        .options(
            selectinload(Meeting.meeting_participants).selectinload(MeetingParticipant.participant),
            selectinload(Meeting.meeting_tags).selectinload(MeetingTag.tag),
            selectinload(Meeting.action_items),
            selectinload(Meeting.transcript_segments),
            selectinload(Meeting.summary),
        )
    )
    meeting = db.scalar(stmt)
    if not meeting:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Meeting not found")
    return meeting


@router.get("", response_model=PaginatedMeetingsResponse)
def list_meetings(
    q: str | None = Query(default=None),
    participant_id: int | None = Query(default=None),
    source_type: str | None = Query(default=None),
    tag: str | None = Query(default=None),
    date_from: datetime | None = Query(default=None),
    date_to: datetime | None = Query(default=None),
    sort: str = Query(default="newest"),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=50),
    db: Session = Depends(get_db),
):
    base_stmt = build_meetings_query(
        q=q,
        participant_id=participant_id,
        source_type=source_type,
        tag=tag,
        date_from=date_from,
        date_to=date_to,
        sort=sort,
    )
    total = db.scalar(select(func.count()).select_from(base_stmt.subquery())) or 0
    total_pages = max(1, math.ceil(total / page_size))
    offset = (page - 1) * page_size
    rows = db.scalars(base_stmt.offset(offset).limit(page_size)).unique().all()

    return PaginatedMeetingsResponse(
        items=[serialize_meeting_item(m) for m in rows],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
        stats=compute_stats(db),
    )


@router.post("", response_model=MeetingDetailOut, status_code=status.HTTP_201_CREATED)
def create_meeting(payload: MeetingCreate, db: Session = Depends(get_db)):
    parsed = parse_txt_transcript(payload.transcript_text)
    if not parsed.segments:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Transcript text must contain at least one valid line.",
        )

    duration = max(payload.duration_seconds, parsed.duration_seconds)
    meeting = Meeting(
        title=payload.title.strip(),
        meeting_date=payload.meeting_date,
        duration_seconds=duration,
        source_type=payload.source_type,
        status="completed",
        host_name=payload.host_name,
        description=payload.description,
    )
    db.add(meeting)
    db.flush()

    attach_transcript_and_summary(
        db,
        meeting,
        parsed,
        extra_participants=payload.participants,
        replace_existing=False,
    )
    if payload.tags:
        sync_meeting_tags(db, meeting, payload.tags)

    db.commit()
    created = _get_meeting_or_404(db, meeting.id)
    base = serialize_meeting_item(created)
    return MeetingDetailOut(
        **base.model_dump(),
        audio_url=created.audio_url,
        created_at=created.created_at,
        updated_at=created.updated_at,
    )


@router.post("/upload", response_model=MeetingDetailOut, status_code=status.HTTP_201_CREATED)
async def upload_new_meeting(
    file: UploadFile = File(...),
    title: str | None = Form(default=None),
    meeting_date: str | None = Form(default=None),
    source_type: str = Form(default="upload"),
    host_name: str = Form(default="Komal Garg"),
    db: Session = Depends(get_db),
):
    raw_bytes = await file.read()
    try:
        parsed = parse_transcript_content(file.filename or "transcript.txt", raw_bytes)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc

    parsed_date = datetime.now(timezone.utc)
    if meeting_date:
        try:
            parsed_date = datetime.fromisoformat(meeting_date.replace("Z", "+00:00"))
        except ValueError:
            pass

    fallback_title = (file.filename or "Uploaded Meeting").rsplit(".", 1)[0].replace("_", " ").replace("-", " ").title()
    final_title = (title or parsed.suggested_title or fallback_title).strip()

    meeting = Meeting(
        title=final_title,
        meeting_date=parsed_date,
        duration_seconds=parsed.duration_seconds,
        source_type=source_type,
        status="completed",
        host_name=host_name,
        description=f"Imported from {file.filename}",
    )
    db.add(meeting)
    db.flush()

    attach_transcript_and_summary(db, meeting, parsed, replace_existing=False)
    db.commit()

    created = _get_meeting_or_404(db, meeting.id)
    base = serialize_meeting_item(created)
    return MeetingDetailOut(
        **base.model_dump(),
        audio_url=created.audio_url,
        created_at=created.created_at,
        updated_at=created.updated_at,
    )


@router.get("/{meeting_id}", response_model=MeetingDetailOut)
def get_meeting(meeting_id: int, db: Session = Depends(get_db)):
    meeting = _get_meeting_or_404(db, meeting_id)
    base = serialize_meeting_item(meeting)
    return MeetingDetailOut(
        **base.model_dump(),
        audio_url=meeting.audio_url,
        created_at=meeting.created_at,
        updated_at=meeting.updated_at,
    )


@router.put("/{meeting_id}", response_model=MeetingDetailOut)
def update_meeting(meeting_id: int, payload: MeetingUpdate, db: Session = Depends(get_db)):
    meeting = _get_meeting_or_404(db, meeting_id)
    if payload.title is not None:
        meeting.title = payload.title.strip()
    if payload.meeting_date is not None:
        meeting.meeting_date = payload.meeting_date
    if payload.duration_seconds is not None:
        meeting.duration_seconds = payload.duration_seconds
    if payload.source_type is not None:
        meeting.source_type = payload.source_type
    if payload.host_name is not None:
        meeting.host_name = payload.host_name
    if payload.description is not None:
        meeting.description = payload.description
    if payload.participants is not None:
        sync_meeting_participants(db, meeting, payload.participants)
    if payload.tags is not None:
        sync_meeting_tags(db, meeting, payload.tags)

    db.commit()
    updated = _get_meeting_or_404(db, meeting_id)
    base = serialize_meeting_item(updated)
    return MeetingDetailOut(
        **base.model_dump(),
        audio_url=updated.audio_url,
        created_at=updated.created_at,
        updated_at=updated.updated_at,
    )


@router.delete("/{meeting_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_meeting(meeting_id: int, db: Session = Depends(get_db)):
    meeting = db.get(Meeting, meeting_id)
    if not meeting:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Meeting not found")
    db.delete(meeting)
    db.commit()
    return None


@router.get("/{meeting_id}/transcript", response_model=list[TranscriptSegmentOut])
def get_transcript(
    meeting_id: int,
    speaker: str | None = Query(default=None),
    db: Session = Depends(get_db),
):
    if not db.get(Meeting, meeting_id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Meeting not found")
    stmt = (
        select(TranscriptSegment)
        .where(TranscriptSegment.meeting_id == meeting_id)
        .order_by(TranscriptSegment.segment_order.asc())
    )
    if speaker and speaker != "all":
        stmt = stmt.where(func.lower(TranscriptSegment.speaker_name) == speaker.strip().lower())
    return db.scalars(stmt).all()


@router.get("/{meeting_id}/transcript/search", response_model=TranscriptSearchResponse)
def search_transcript(
    meeting_id: int,
    q: str = Query(..., min_length=1),
    db: Session = Depends(get_db),
):
    if not db.get(Meeting, meeting_id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Meeting not found")
    pattern = f"%{q.strip()}%"
    stmt = (
        select(TranscriptSegment)
        .where(
            TranscriptSegment.meeting_id == meeting_id,
            TranscriptSegment.text.ilike(pattern),
        )
        .order_by(TranscriptSegment.segment_order.asc())
    )
    matches = db.scalars(stmt).all()
    return TranscriptSearchResponse(
        query=q,
        total_matches=len(matches),
        segments=[TranscriptSegmentOut.model_validate(m) for m in matches],
    )


@router.post("/{meeting_id}/transcript/upload", response_model=list[TranscriptSegmentOut])
async def upload_transcript_to_meeting(
    meeting_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    meeting = _get_meeting_or_404(db, meeting_id)
    raw_bytes = await file.read()
    try:
        parsed = parse_transcript_content(file.filename or "transcript.txt", raw_bytes)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc

    meeting.duration_seconds = max(meeting.duration_seconds, parsed.duration_seconds)
    attach_transcript_and_summary(db, meeting, parsed, replace_existing=True)
    db.commit()

    stmt = (
        select(TranscriptSegment)
        .where(TranscriptSegment.meeting_id == meeting_id)
        .order_by(TranscriptSegment.segment_order.asc())
    )
    return db.scalars(stmt).all()


@router.get("/{meeting_id}/summary", response_model=MeetingSummaryOut)
def get_meeting_summary(meeting_id: int, db: Session = Depends(get_db)):
    meeting = _get_meeting_or_404(db, meeting_id)
    if meeting.summary:
        return meeting.summary

    # Generate summary on demand if missing
    seg_dicts = [
        {
            "speaker_name": s.speaker_name,
            "start_time": s.start_time,
            "end_time": s.end_time,
            "text": s.text,
        }
        for s in meeting.transcript_segments
    ]
    participants = [mp.participant.name for mp in meeting.meeting_participants if mp.participant]
    data = generate_meeting_summary(meeting.title, seg_dicts, participants)
    summary = MeetingSummary(
        meeting_id=meeting.id,
        overview=data["overview"],
        key_takeaways=data["key_takeaways"],
        topics_discussed=data["topics_discussed"],
        decisions_made=data["decisions_made"],
        chapters=data["chapters"],
        generated_by=data.get("generated_by", "deterministic"),
    )
    db.add(summary)
    db.commit()
    db.refresh(summary)
    return summary


@router.get("/{meeting_id}/export")
def export_meeting(
    meeting_id: int,
    format: str = Query(default="md", pattern="^(txt|md)$"),
    db: Session = Depends(get_db),
):
    meeting = _get_meeting_or_404(db, meeting_id)
    lines: list[str] = []
    date_str = meeting.meeting_date.strftime("%Y-%m-%d %H:%M UTC")

    if format == "md":
        lines.append(f"# {meeting.title}")
        lines.append(f"**Date:** {date_str} | **Duration:** {meeting.duration_seconds // 60} min | **Source:** {meeting.source_type}")
        lines.append("")
        if meeting.summary:
            lines.append("## Overview")
            lines.append(meeting.summary.overview)
            lines.append("")
            lines.append("## Key Takeaways")
            for t in meeting.summary.key_takeaways:
                lines.append(f"- {t}")
            lines.append("")
            lines.append("## Decisions Made")
            for d in meeting.summary.decisions_made:
                lines.append(f"- {d}")
            lines.append("")
        lines.append("## Action Items")
        for item in meeting.action_items:
            mark = "x" if item.status == "completed" else " "
            assignee = f" (@{item.assignee_name})" if item.assignee_name else ""
            lines.append(f"- [{mark}] **{item.title}**{assignee} [{item.priority}]")
        lines.append("")
        lines.append("## Transcript")
        for seg in meeting.transcript_segments:
            mm, ss = divmod(int(seg.start_time), 60)
            lines.append(f"**[{mm:02d}:{ss:02d}] {seg.speaker_name}:** {seg.text}")
        filename = f"meeting-{meeting.id}.md"
        media_type = "text/markdown"
    else:
        lines.append(meeting.title)
        lines.append(f"Date: {date_str} | Duration: {meeting.duration_seconds // 60} min")
        lines.append("=" * 60)
        if meeting.summary:
            lines.append("\nOVERVIEW:\n" + meeting.summary.overview)
            lines.append("\nKEY TAKEAWAYS:")
            for t in meeting.summary.key_takeaways:
                lines.append(f"* {t}")
        lines.append("\nTRANSCRIPT:")
        for seg in meeting.transcript_segments:
            mm, ss = divmod(int(seg.start_time), 60)
            lines.append(f"[{mm:02d}:{ss:02d}] {seg.speaker_name}: {seg.text}")
        filename = f"meeting-{meeting.id}.txt"
        media_type = "text/plain"

    return PlainTextResponse(
        content="\n".join(lines),
        media_type=media_type,
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.get("/{meeting_id}/comments", response_model=list[CommentOut])
def list_comments(meeting_id: int, db: Session = Depends(get_db)):
    if not db.get(Meeting, meeting_id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Meeting not found")
    return db.scalars(
        select(Comment).where(Comment.meeting_id == meeting_id).order_by(Comment.created_at.desc())
    ).all()


@router.post("/{meeting_id}/comments", response_model=CommentOut, status_code=status.HTTP_201_CREATED)
def create_comment(meeting_id: int, payload: CommentCreate, db: Session = Depends(get_db)):
    if not db.get(Meeting, meeting_id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Meeting not found")
    comment = Comment(
        meeting_id=meeting_id,
        segment_id=payload.segment_id,
        author_name=payload.author_name.strip(),
        content=payload.content.strip(),
        highlight_text=payload.highlight_text,
    )
    db.add(comment)
    db.commit()
    db.refresh(comment)
    return comment


@router.post("/{meeting_id}/tags", response_model=list[TagOut])
def add_meeting_tag(meeting_id: int, payload: TagCreate, db: Session = Depends(get_db)):
    meeting = _get_meeting_or_404(db, meeting_id)
    tag = get_or_create_tag(db, payload.name)
    exists = db.scalar(
        select(MeetingTag).where(MeetingTag.meeting_id == meeting_id, MeetingTag.tag_id == tag.id)
    )
    if not exists:
        db.add(MeetingTag(meeting_id=meeting_id, tag_id=tag.id))
        db.commit()
    refreshed = _get_meeting_or_404(db, meeting.id)
    return [TagOut.model_validate(mt.tag) for mt in refreshed.meeting_tags if mt.tag]


@router.delete("/{meeting_id}/tags/{tag_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_meeting_tag(meeting_id: int, tag_id: int, db: Session = Depends(get_db)):
    db.query(MeetingTag).filter(
        MeetingTag.meeting_id == meeting_id, MeetingTag.tag_id == tag_id
    ).delete()
    db.commit()
    return None


@router.post("/{meeting_id}/ask", response_model=AskAIResponse)
def ask_meeting_ai(meeting_id: int, payload: AskAIRequest, db: Session = Depends(get_db)):
    meeting = _get_meeting_or_404(db, meeting_id)
    seg_dicts = [
        {
            "speaker_name": s.speaker_name,
            "start_time": s.start_time,
            "end_time": s.end_time,
            "text": s.text,
        }
        for s in meeting.transcript_segments
    ]
    overview = meeting.summary.overview if meeting.summary else (meeting.description or meeting.title)
    result = answer_meeting_question(meeting.title, overview, seg_dicts, payload.question)
    return AskAIResponse(**result)


@router.get("/{meeting_id}/intelligence", response_model=MeetingIntelligenceOut)
def get_meeting_intelligence(meeting_id: int, db: Session = Depends(get_db)):
    meeting = _get_meeting_or_404(db, meeting_id)
    data = compute_meeting_intelligence(meeting.transcript_segments)
    return MeetingIntelligenceOut(**data)


@router.patch("/{meeting_id}/transcript/{segment_id}", response_model=TranscriptSegmentOut)
def update_transcript_segment(
    meeting_id: int,
    segment_id: int,
    payload: TranscriptSegmentUpdate,
    db: Session = Depends(get_db),
):
    if not db.get(Meeting, meeting_id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Meeting not found")
    segment = db.scalar(
        select(TranscriptSegment).where(
            TranscriptSegment.id == segment_id,
            TranscriptSegment.meeting_id == meeting_id,
        )
    )
    if not segment:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Transcript segment not found")

    if payload.text is not None:
        segment.text = payload.text.strip()
    if payload.speaker_name is not None:
        clean_speaker = payload.speaker_name.strip()
        segment.speaker_name = clean_speaker
        participant = get_or_create_participant(db, clean_speaker)
        segment.participant_id = participant.id
        exists_link = db.scalar(
            select(MeetingParticipant).where(
                MeetingParticipant.meeting_id == meeting_id,
                MeetingParticipant.participant_id == participant.id,
            )
        )
        if not exists_link:
            db.add(
                MeetingParticipant(
                    meeting_id=meeting_id,
                    participant_id=participant.id,
                    speaker_label=participant.name,
                )
            )

    db.commit()
    db.refresh(segment)
    return segment


@router.get("/{meeting_id}/soundbites", response_model=list[SoundbiteOut])
def list_soundbites(meeting_id: int, db: Session = Depends(get_db)):
    if not db.get(Meeting, meeting_id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Meeting not found")
    return db.scalars(
        select(Soundbite)
        .where(Soundbite.meeting_id == meeting_id)
        .order_by(Soundbite.start_time.asc(), Soundbite.id.asc())
    ).all()


@router.post(
    "/{meeting_id}/soundbites",
    response_model=SoundbiteOut,
    status_code=status.HTTP_201_CREATED,
)
def create_soundbite(
    meeting_id: int,
    payload: SoundbiteCreate,
    db: Session = Depends(get_db),
):
    if not db.get(Meeting, meeting_id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Meeting not found")
    if payload.end_time <= payload.start_time:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="end_time must be greater than start_time",
        )
    sb = Soundbite(
        meeting_id=meeting_id,
        segment_id=payload.segment_id,
        title=payload.title.strip(),
        speaker_name=payload.speaker_name.strip() if payload.speaker_name else None,
        start_time=round(payload.start_time, 2),
        end_time=round(payload.end_time, 2),
    )
    db.add(sb)
    db.commit()
    db.refresh(sb)
    return sb

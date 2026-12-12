from datetime import datetime, timedelta, timezone
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session, selectinload

from app.models import (
    ActionItem,
    Meeting,
    MeetingParticipant,
    MeetingSummary,
    MeetingTag,
    Participant,
    Tag,
    TranscriptSegment,
)
from app.schemas import MeetingListItem, MeetingStats, ParticipantOut, TagOut
from app.services.summary_service import generate_meeting_summary
from app.utils.parsers import ParsedTranscriptResult, pick_avatar_color

TAG_COLORS = ["#6366f1", "#0ea5e9", "#10b981", "#f59e0b", "#ec4899", "#8b5cf6"]


def get_or_create_participant(db: Session, name: str, role: str | None = None) -> Participant:
    clean_name = name.strip()
    existing = db.scalar(
        select(Participant).where(func.lower(Participant.name) == clean_name.lower())
    )
    if existing:
        return existing
    participant = Participant(
        name=clean_name,
        role=role,
        avatar_color=pick_avatar_color(clean_name),
    )
    db.add(participant)
    db.flush()
    return participant


def get_or_create_tag(db: Session, name: str) -> Tag:
    clean = name.strip()
    existing = db.scalar(select(Tag).where(func.lower(Tag.name) == clean.lower()))
    if existing:
        return existing
    color = TAG_COLORS[sum(ord(c) for c in clean) % len(TAG_COLORS)]
    tag = Tag(name=clean, color=color)
    db.add(tag)
    db.flush()
    return tag


def sync_meeting_participants(db: Session, meeting: Meeting, names: list[str]) -> dict[str, Participant]:
    # Deduplicate case-insensitively while preserving order
    unique_names: list[str] = []
    seen: set[str] = set()
    for n in names:
        clean = n.strip()
        if clean and clean.lower() not in seen:
            seen.add(clean.lower())
            unique_names.append(clean)

    db.query(MeetingParticipant).filter(MeetingParticipant.meeting_id == meeting.id).delete()
    participant_map: dict[str, Participant] = {}
    for name in unique_names:
        p = get_or_create_participant(db, name)
        participant_map[name.lower()] = p
        db.add(MeetingParticipant(meeting_id=meeting.id, participant_id=p.id, speaker_label=p.name))
    db.flush()
    return participant_map


def sync_meeting_tags(db: Session, meeting: Meeting, tag_names: list[str]) -> None:
    db.query(MeetingTag).filter(MeetingTag.meeting_id == meeting.id).delete()
    seen: set[str] = set()
    for name in tag_names:
        clean = name.strip()
        if clean and clean.lower() not in seen:
            seen.add(clean.lower())
            tag = get_or_create_tag(db, clean)
            db.add(MeetingTag(meeting_id=meeting.id, tag_id=tag.id))
    db.flush()


def attach_transcript_and_summary(
    db: Session,
    meeting: Meeting,
    parsed: ParsedTranscriptResult,
    extra_participants: list[str] | None = None,
    replace_existing: bool = True,
) -> None:
    if replace_existing:
        db.query(TranscriptSegment).filter(TranscriptSegment.meeting_id == meeting.id).delete()
        db.query(MeetingSummary).filter(MeetingSummary.meeting_id == meeting.id).delete()

    combined_names = list(dict.fromkeys([*(extra_participants or []), *parsed.participants]))
    if not combined_names:
        combined_names = ["Speaker 1"]
    participant_map = sync_meeting_participants(db, meeting, combined_names)

    seg_dicts: list[dict] = []
    for order_idx, seg in enumerate(parsed.segments):
        participant = participant_map.get(seg.speaker_name.lower())
        if participant is None:
            participant = get_or_create_participant(db, seg.speaker_name)
            participant_map[seg.speaker_name.lower()] = participant
            db.add(MeetingParticipant(meeting_id=meeting.id, participant_id=participant.id, speaker_label=participant.name))
        db.add(
            TranscriptSegment(
                meeting_id=meeting.id,
                participant_id=participant.id,
                speaker_name=seg.speaker_name,
                segment_order=order_idx,
                start_time=seg.start_time,
                end_time=seg.end_time,
                text=seg.text,
            )
        )
        seg_dicts.append(
            {
                "speaker_name": seg.speaker_name,
                "start_time": seg.start_time,
                "end_time": seg.end_time,
                "text": seg.text,
            }
        )

    summary_data = generate_meeting_summary(meeting.title, seg_dicts, combined_names)
    db.add(
        MeetingSummary(
            meeting_id=meeting.id,
            overview=summary_data["overview"],
            key_takeaways=summary_data["key_takeaways"],
            topics_discussed=summary_data["topics_discussed"],
            decisions_made=summary_data["decisions_made"],
            chapters=summary_data["chapters"],
            generated_by=summary_data.get("generated_by", "deterministic"),
        )
    )
    db.flush()


def serialize_meeting_item(meeting: Meeting) -> MeetingListItem:
    participants = [
        ParticipantOut.model_validate(mp.participant)
        for mp in meeting.meeting_participants
        if mp.participant is not None
    ]
    tags = [
        TagOut.model_validate(mt.tag)
        for mt in meeting.meeting_tags
        if mt.tag is not None
    ]
    total_actions = len(meeting.action_items)
    completed_actions = sum(1 for a in meeting.action_items if a.status == "completed")
    return MeetingListItem(
        id=meeting.id,
        title=meeting.title,
        meeting_date=meeting.meeting_date,
        duration_seconds=meeting.duration_seconds,
        source_type=meeting.source_type,
        status=meeting.status,
        host_name=meeting.host_name,
        description=meeting.description,
        participants=participants,
        tags=tags,
        action_items_count=total_actions,
        completed_action_items_count=completed_actions,
        segments_count=len(meeting.transcript_segments),
    )


def compute_stats(db: Session) -> MeetingStats:
    total_meetings = db.scalar(select(func.count(Meeting.id))) or 0
    total_duration = db.scalar(select(func.coalesce(func.sum(Meeting.duration_seconds), 0))) or 0
    total_participants = db.scalar(select(func.count(Participant.id))) or 0
    cutoff = datetime.now(timezone.utc) - timedelta(days=7)
    recent_meetings_7d = db.scalar(
        select(func.count(Meeting.id)).where(Meeting.meeting_date >= cutoff)
    ) or 0
    pending_action_items = db.scalar(
        select(func.count(ActionItem.id)).where(ActionItem.status != "completed")
    ) or 0
    return MeetingStats(
        total_meetings=total_meetings,
        total_duration_seconds=int(total_duration),
        total_participants=total_participants,
        recent_meetings_7d=recent_meetings_7d,
        pending_action_items=pending_action_items,
    )


def build_meetings_query(
    q: str | None = None,
    participant_id: int | None = None,
    source_type: str | None = None,
    tag: str | None = None,
    date_from: datetime | None = None,
    date_to: datetime | None = None,
    sort: str = "newest",
):
    stmt = (
        select(Meeting)
        .options(
            selectinload(Meeting.meeting_participants).selectinload(MeetingParticipant.participant),
            selectinload(Meeting.meeting_tags).selectinload(MeetingTag.tag),
            selectinload(Meeting.action_items),
            selectinload(Meeting.transcript_segments),
        )
        .distinct()
    )

    if q and q.strip():
        pattern = f"%{q.strip()}%"
        stmt = (
            stmt.outerjoin(Meeting.meeting_participants)
            .outerjoin(MeetingParticipant.participant)
            .where(
                or_(
                    Meeting.title.ilike(pattern),
                    Meeting.description.ilike(pattern),
                    Participant.name.ilike(pattern),
                )
            )
        )

    if participant_id is not None:
        stmt = stmt.where(
            Meeting.id.in_(
                select(MeetingParticipant.meeting_id).where(
                    MeetingParticipant.participant_id == participant_id
                )
            )
        )

    if source_type and source_type != "all":
        stmt = stmt.where(Meeting.source_type == source_type)

    if tag and tag.strip():
        stmt = stmt.where(
            Meeting.id.in_(
                select(MeetingTag.meeting_id)
                .join(Tag, MeetingTag.tag_id == Tag.id)
                .where(func.lower(Tag.name) == tag.strip().lower())
            )
        )

    if date_from:
        stmt = stmt.where(Meeting.meeting_date >= date_from)
    if date_to:
        stmt = stmt.where(Meeting.meeting_date <= date_to)

    if sort == "oldest":
        stmt = stmt.order_by(Meeting.meeting_date.asc(), Meeting.id.asc())
    elif sort == "duration_desc":
        stmt = stmt.order_by(Meeting.duration_seconds.desc(), Meeting.meeting_date.desc())
    elif sort == "title_asc":
        stmt = stmt.order_by(Meeting.title.asc())
    else:
        stmt = stmt.order_by(Meeting.meeting_date.desc(), Meeting.id.desc())

    return stmt

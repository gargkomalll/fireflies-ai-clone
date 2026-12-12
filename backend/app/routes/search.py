from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import ActionItem, Comment, Meeting, Participant, Soundbite, Tag, TranscriptSegment
from app.schemas import GlobalSearchHit, GlobalSearchResponse, ParticipantOut, TagOut

router = APIRouter(tags=["participants-and-search"])


@router.get("/api/participants", response_model=list[ParticipantOut])
def list_participants(db: Session = Depends(get_db)):
    return db.scalars(select(Participant).order_by(Participant.name.asc())).all()


@router.get("/api/tags", response_model=list[TagOut])
def list_tags(db: Session = Depends(get_db)):
    return db.scalars(select(Tag).order_by(Tag.name.asc())).all()


@router.delete("/api/comments/{comment_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_comment(comment_id: int, db: Session = Depends(get_db)):
    comment = db.get(Comment, comment_id)
    if not comment:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Comment not found")
    db.delete(comment)
    db.commit()
    return None


@router.delete("/api/soundbites/{soundbite_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_soundbite(soundbite_id: int, db: Session = Depends(get_db)):
    soundbite = db.get(Soundbite, soundbite_id)
    if not soundbite:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Soundbite not found")
    db.delete(soundbite)
    db.commit()
    return None


@router.get("/api/search", response_model=GlobalSearchResponse)
def global_search(
    q: str = Query(..., min_length=1),
    db: Session = Depends(get_db),
):
    term = q.strip()
    pattern = f"%{term}%"
    hits: list[GlobalSearchHit] = []

    meetings = db.scalars(
        select(Meeting)
        .where(or_(Meeting.title.ilike(pattern), Meeting.description.ilike(pattern)))
        .order_by(Meeting.meeting_date.desc())
        .limit(8)
    ).all()
    for m in meetings:
        hits.append(
            GlobalSearchHit(
                meeting_id=m.id,
                meeting_title=m.title,
                meeting_date=m.meeting_date,
                hit_type="meeting",
                snippet=m.description or f"{m.source_type.replace('_', ' ').title()} meeting",
            )
        )

    seg_rows = db.execute(
        select(TranscriptSegment, Meeting)
        .join(Meeting, TranscriptSegment.meeting_id == Meeting.id)
        .where(TranscriptSegment.text.ilike(pattern))
        .order_by(Meeting.meeting_date.desc(), TranscriptSegment.segment_order.asc())
        .limit(12)
    ).all()
    for seg, m in seg_rows:
        hits.append(
            GlobalSearchHit(
                meeting_id=m.id,
                meeting_title=m.title,
                meeting_date=m.meeting_date,
                hit_type="transcript",
                snippet=f"{seg.speaker_name}: {seg.text}",
                timestamp=seg.start_time,
            )
        )

    action_rows = db.execute(
        select(ActionItem, Meeting)
        .join(Meeting, ActionItem.meeting_id == Meeting.id)
        .where(or_(ActionItem.title.ilike(pattern), ActionItem.description.ilike(pattern)))
        .order_by(Meeting.meeting_date.desc())
        .limit(8)
    ).all()
    for item, m in action_rows:
        hits.append(
            GlobalSearchHit(
                meeting_id=m.id,
                meeting_title=m.title,
                meeting_date=m.meeting_date,
                hit_type="action_item",
                snippet=f"[{item.status.replace('_', ' ').title()}] {item.title}",
            )
        )

    return GlobalSearchResponse(query=term, total=len(hits), hits=hits)

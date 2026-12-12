from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import ActionItem, Meeting
from app.schemas import ActionItemCreate, ActionItemOut, ActionItemUpdate
from app.services.meeting_service import get_or_create_participant

router = APIRouter(tags=["action-items"])


@router.get("/api/meetings/{meeting_id}/action-items", response_model=list[ActionItemOut])
def list_action_items(
    meeting_id: int,
    status_filter: str | None = Query(default=None, alias="status"),
    db: Session = Depends(get_db),
):
    if not db.get(Meeting, meeting_id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Meeting not found")
    stmt = (
        select(ActionItem)
        .where(ActionItem.meeting_id == meeting_id)
        .order_by(ActionItem.created_at.asc(), ActionItem.id.asc())
    )
    if status_filter and status_filter != "all":
        stmt = stmt.where(ActionItem.status == status_filter)
    return db.scalars(stmt).all()


@router.post(
    "/api/meetings/{meeting_id}/action-items",
    response_model=ActionItemOut,
    status_code=status.HTTP_201_CREATED,
)
def create_action_item(
    meeting_id: int,
    payload: ActionItemCreate,
    db: Session = Depends(get_db),
):
    if not db.get(Meeting, meeting_id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Meeting not found")

    assignee_id = None
    assignee_name = payload.assignee_name.strip() if payload.assignee_name else None
    if assignee_name:
        participant = get_or_create_participant(db, assignee_name)
        assignee_id = participant.id
        assignee_name = participant.name

    item = ActionItem(
        meeting_id=meeting_id,
        assignee_id=assignee_id,
        assignee_name=assignee_name,
        title=payload.title.strip(),
        description=payload.description,
        due_date=payload.due_date,
        priority=payload.priority,
        status=payload.status,
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.put("/api/action-items/{item_id}", response_model=ActionItemOut)
def update_action_item(
    item_id: int,
    payload: ActionItemUpdate,
    db: Session = Depends(get_db),
):
    item = db.get(ActionItem, item_id)
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Action item not found")

    if payload.title is not None:
        item.title = payload.title.strip()
    if payload.description is not None:
        item.description = payload.description
    if payload.due_date is not None:
        item.due_date = payload.due_date
    if payload.priority is not None:
        item.priority = payload.priority
    if payload.status is not None:
        item.status = payload.status
    if payload.assignee_name is not None:
        clean_name = payload.assignee_name.strip()
        if clean_name:
            participant = get_or_create_participant(db, clean_name)
            item.assignee_id = participant.id
            item.assignee_name = participant.name
        else:
            item.assignee_id = None
            item.assignee_name = None

    db.commit()
    db.refresh(item)
    return item


@router.delete("/api/action-items/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_action_item(item_id: int, db: Session = Depends(get_db)):
    item = db.get(ActionItem, item_id)
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Action item not found")
    db.delete(item)
    db.commit()
    return None

from datetime import date, datetime
from typing import Literal
from pydantic import BaseModel, Field


class ParticipantBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    email: str | None = None
    role: str | None = None
    avatar_color: str = "#6366f1"


class ParticipantOut(ParticipantBase):
    id: int

    model_config = {"from_attributes": True}


class TagOut(BaseModel):
    id: int
    name: str
    color: str

    model_config = {"from_attributes": True}


class TagCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=60)
    color: str = "#6366f1"


class TranscriptSegmentOut(BaseModel):
    id: int
    meeting_id: int
    participant_id: int | None = None
    speaker_name: str
    segment_order: int
    start_time: float
    end_time: float
    text: str

    model_config = {"from_attributes": True}


class TopicDiscussed(BaseModel):
    topic: str
    summary: str


class ChapterItem(BaseModel):
    title: str
    start_time: float
    end_time: float
    summary: str


class MeetingSummaryOut(BaseModel):
    id: int
    meeting_id: int
    overview: str
    key_takeaways: list[str]
    topics_discussed: list[TopicDiscussed]
    decisions_made: list[str]
    chapters: list[ChapterItem]
    generated_by: str
    updated_at: datetime

    model_config = {"from_attributes": True}


ActionPriority = Literal["low", "medium", "high"]
ActionStatus = Literal["pending", "in_progress", "completed"]


class ActionItemCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    description: str | None = None
    assignee_name: str | None = Field(default=None, max_length=120)
    due_date: date | None = None
    priority: ActionPriority = "medium"
    status: ActionStatus = "pending"


class ActionItemUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=255)
    description: str | None = None
    assignee_name: str | None = Field(default=None, max_length=120)
    due_date: date | None = None
    priority: ActionPriority | None = None
    status: ActionStatus | None = None


class ActionItemOut(BaseModel):
    id: int
    meeting_id: int
    assignee_id: int | None = None
    assignee_name: str | None = None
    title: str
    description: str | None = None
    due_date: date | None = None
    priority: str
    status: str
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class CommentCreate(BaseModel):
    segment_id: int | None = None
    author_name: str = Field(default="Komal Garg", min_length=1, max_length=120)
    content: str = Field(..., min_length=1, max_length=2000)
    highlight_text: str | None = None


class CommentOut(BaseModel):
    id: int
    meeting_id: int
    segment_id: int | None = None
    author_name: str
    content: str
    highlight_text: str | None = None
    created_at: datetime

    model_config = {"from_attributes": True}


class MeetingListItem(BaseModel):
    id: int
    title: str
    meeting_date: datetime
    duration_seconds: int
    source_type: str
    status: str
    host_name: str | None = None
    description: str | None = None
    participants: list[ParticipantOut] = []
    tags: list[TagOut] = []
    action_items_count: int = 0
    completed_action_items_count: int = 0
    segments_count: int = 0

    model_config = {"from_attributes": True}


class MeetingDetailOut(MeetingListItem):
    audio_url: str | None = None
    created_at: datetime
    updated_at: datetime


class MeetingCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    meeting_date: datetime
    duration_seconds: int = Field(..., ge=60, le=86400)
    source_type: str = Field(default="manual", max_length=50)
    host_name: str | None = Field(default="Komal Garg", max_length=120)
    description: str | None = None
    participants: list[str] = Field(default_factory=list)
    transcript_text: str = Field(..., min_length=10)
    tags: list[str] = Field(default_factory=list)


class MeetingUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=255)
    meeting_date: datetime | None = None
    duration_seconds: int | None = Field(default=None, ge=60, le=86400)
    source_type: str | None = Field(default=None, max_length=50)
    host_name: str | None = Field(default=None, max_length=120)
    description: str | None = None
    participants: list[str] | None = None
    tags: list[str] | None = None


class MeetingStats(BaseModel):
    total_meetings: int
    total_duration_seconds: int
    total_participants: int
    recent_meetings_7d: int
    pending_action_items: int


class PaginatedMeetingsResponse(BaseModel):
    items: list[MeetingListItem]
    total: int
    page: int
    page_size: int
    total_pages: int
    stats: MeetingStats


class TranscriptSearchResponse(BaseModel):
    query: str
    total_matches: int
    segments: list[TranscriptSegmentOut]


class GlobalSearchHit(BaseModel):
    meeting_id: int
    meeting_title: str
    meeting_date: datetime
    hit_type: Literal["meeting", "transcript", "action_item"]
    snippet: str
    timestamp: float | None = None


class GlobalSearchResponse(BaseModel):
    query: str
    total: int
    hits: list[GlobalSearchHit]


class AskAIRequest(BaseModel):
    question: str = Field(..., min_length=2, max_length=1000)


class AskAICitation(BaseModel):
    speaker_name: str
    start_time: float
    text: str


class AskAIResponse(BaseModel):
    answer: str
    mode: Literal["llm", "local_retrieval"]
    citations: list[AskAICitation]


class TranscriptSegmentUpdate(BaseModel):
    speaker_name: str | None = Field(default=None, min_length=1, max_length=120)
    text: str | None = Field(default=None, min_length=1, max_length=10000)


class SoundbiteCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    start_time: float = Field(..., ge=0)
    end_time: float = Field(..., gt=0)
    segment_id: int | None = None
    speaker_name: str | None = Field(default=None, max_length=120)


class SoundbiteOut(BaseModel):
    id: int
    meeting_id: int
    segment_id: int | None = None
    title: str
    speaker_name: str | None = None
    start_time: float
    end_time: float
    created_at: datetime

    model_config = {"from_attributes": True}


class SpeakerAnalytics(BaseModel):
    speaker_name: str
    talk_seconds: float
    talk_percentage: float
    word_count: int
    wpm: int
    segment_count: int


class SmartFiltersOut(BaseModel):
    questions: list[int]
    metrics: list[int]
    dates: list[int]
    action_cues: list[int]


class SentimentBreakdownOut(BaseModel):
    positive_count: int
    neutral_count: int
    negative_count: int
    positive_segment_ids: list[int]
    neutral_segment_ids: list[int]
    negative_segment_ids: list[int]


class TopicKeywordOut(BaseModel):
    term: str
    count: int
    segment_ids: list[int]


class MeetingIntelligenceOut(BaseModel):
    speakers: list[SpeakerAnalytics]
    smart_filters: SmartFiltersOut
    sentiment: SentimentBreakdownOut
    topics: list[TopicKeywordOut]

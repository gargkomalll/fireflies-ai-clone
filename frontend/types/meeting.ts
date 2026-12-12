export interface Participant {
  id: number;
  name: string;
  email?: string | null;
  role?: string | null;
  avatar_color: string;
}

export interface Tag {
  id: number;
  name: string;
  color: string;
}

export interface MeetingListItem {
  id: number;
  title: string;
  meeting_date: string;
  duration_seconds: number;
  source_type: string;
  status: string;
  host_name?: string | null;
  description?: string | null;
  participants: Participant[];
  tags: Tag[];
  action_items_count: number;
  completed_action_items_count: number;
  segments_count: number;
}

export interface MeetingDetail extends MeetingListItem {
  audio_url?: string | null;
  created_at: string;
  updated_at: string;
}

export interface MeetingStats {
  total_meetings: number;
  total_duration_seconds: number;
  total_participants: number;
  recent_meetings_7d: number;
  pending_action_items: number;
}

export interface PaginatedMeetingsResponse {
  items: MeetingListItem[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
  stats: MeetingStats;
}

export interface TranscriptSegment {
  id: number;
  meeting_id: number;
  participant_id?: number | null;
  speaker_name: string;
  segment_order: number;
  start_time: number;
  end_time: number;
  text: string;
}

export interface TopicDiscussed {
  topic: string;
  summary: string;
}

export interface ChapterItem {
  title: string;
  start_time: number;
  end_time: number;
  summary: string;
}

export interface MeetingSummary {
  id: number;
  meeting_id: number;
  overview: string;
  key_takeaways: string[];
  topics_discussed: TopicDiscussed[];
  decisions_made: string[];
  chapters: ChapterItem[];
  generated_by: string;
  updated_at: string;
}

export type ActionPriority = "low" | "medium" | "high";
export type ActionStatus = "pending" | "in_progress" | "completed";

export interface ActionItem {
  id: number;
  meeting_id: number;
  assignee_id?: number | null;
  assignee_name?: string | null;
  title: string;
  description?: string | null;
  due_date?: string | null;
  priority: ActionPriority;
  status: ActionStatus;
  created_at: string;
  updated_at: string;
}

export interface CommentItem {
  id: number;
  meeting_id: number;
  segment_id?: number | null;
  author_name: string;
  content: string;
  highlight_text?: string | null;
  created_at: string;
}

export interface GlobalSearchHit {
  meeting_id: number;
  meeting_title: string;
  meeting_date: string;
  hit_type: "meeting" | "transcript" | "action_item";
  snippet: string;
  timestamp?: number | null;
}

export interface GlobalSearchResponse {
  query: string;
  total: number;
  hits: GlobalSearchHit[];
}

export interface AskAIResponse {
  answer: string;
  mode: "llm" | "local_retrieval";
  citations: {
    speaker_name: string;
    start_time: number;
    text: string;
  }[];
}

export interface Soundbite {
  id: number;
  meeting_id: number;
  segment_id?: number | null;
  title: string;
  speaker_name?: string | null;
  start_time: number;
  end_time: number;
  created_at: string;
}

export interface SpeakerAnalytics {
  speaker_name: string;
  talk_seconds: number;
  talk_percentage: number;
  word_count: number;
  wpm: number;
  segment_count: number;
}

export interface MeetingIntelligence {
  speakers: SpeakerAnalytics[];
  smart_filters: {
    questions: number[];
    metrics: number[];
    dates: number[];
    action_cues: number[];
  };
  sentiment: {
    positive_count: number;
    neutral_count: number;
    negative_count: number;
    positive_segment_ids: number[];
    neutral_segment_ids: number[];
    negative_segment_ids: number[];
  };
  topics: {
    term: string;
    count: number;
    segment_ids: number[];
  }[];
}

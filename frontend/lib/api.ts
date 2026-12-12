import type {
  ActionItem,
  ActionPriority,
  ActionStatus,
  AskAIResponse,
  CommentItem,
  GlobalSearchResponse,
  MeetingDetail,
  MeetingIntelligence,
  MeetingSummary,
  PaginatedMeetingsResponse,
  Participant,
  Soundbite,
  Tag,
  TranscriptSegment,
} from "@/types/meeting";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:8000";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      ...(init?.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
      ...init?.headers,
    },
    cache: "no-store",
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const err = await res.json();
      if (err?.detail) {
        message = typeof err.detail === "string" ? err.detail : JSON.stringify(err.detail);
      }
    } catch {
      // ignore non-json errors
    }
    throw new Error(message);
  }

  if (res.status === 204) {
    return undefined as T;
  }
  return res.json() as Promise<T>;
}

export interface ListMeetingsParams {
  q?: string;
  participant_id?: number;
  source_type?: string;
  tag?: string;
  date_from?: string;
  date_to?: string;
  sort?: string;
  page?: number;
  page_size?: number;
}

export const api = {
  listMeetings(params: ListMeetingsParams = {}): Promise<PaginatedMeetingsResponse> {
    const sp = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "" && v !== "all") {
        sp.set(k, String(v));
      }
    });
    const qs = sp.toString();
    return request<PaginatedMeetingsResponse>(`/api/meetings${qs ? `?${qs}` : ""}`);
  },

  getMeeting(id: number): Promise<MeetingDetail> {
    return request<MeetingDetail>(`/api/meetings/${id}`);
  },

  createMeeting(payload: {
    title: string;
    meeting_date: string;
    duration_seconds: number;
    source_type: string;
    host_name?: string;
    description?: string;
    participants: string[];
    transcript_text: string;
    tags?: string[];
  }): Promise<MeetingDetail> {
    return request<MeetingDetail>("/api/meetings", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  uploadNewMeeting(formData: FormData): Promise<MeetingDetail> {
    return request<MeetingDetail>("/api/meetings/upload", {
      method: "POST",
      body: formData,
    });
  },

  updateMeeting(
    id: number,
    payload: {
      title?: string;
      meeting_date?: string;
      duration_seconds?: number;
      source_type?: string;
      host_name?: string;
      description?: string;
      participants?: string[];
      tags?: string[];
    }
  ): Promise<MeetingDetail> {
    return request<MeetingDetail>(`/api/meetings/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },

  deleteMeeting(id: number): Promise<void> {
    return request<void>(`/api/meetings/${id}`, { method: "DELETE" });
  },

  getTranscript(id: number, speaker?: string): Promise<TranscriptSegment[]> {
    const qs = speaker && speaker !== "all" ? `?speaker=${encodeURIComponent(speaker)}` : "";
    return request<TranscriptSegment[]>(`/api/meetings/${id}/transcript${qs}`);
  },

  searchTranscript(
    id: number,
    q: string
  ): Promise<{ query: string; total_matches: number; segments: TranscriptSegment[] }> {
    return request(`/api/meetings/${id}/transcript/search?q=${encodeURIComponent(q)}`);
  },

  uploadTranscriptToMeeting(id: number, file: File): Promise<TranscriptSegment[]> {
    const fd = new FormData();
    fd.append("file", file);
    return request<TranscriptSegment[]>(`/api/meetings/${id}/transcript/upload`, {
      method: "POST",
      body: fd,
    });
  },

  getSummary(id: number): Promise<MeetingSummary> {
    return request<MeetingSummary>(`/api/meetings/${id}/summary`);
  },

  getActionItems(id: number, status?: string): Promise<ActionItem[]> {
    const qs = status && status !== "all" ? `?status=${encodeURIComponent(status)}` : "";
    return request<ActionItem[]>(`/api/meetings/${id}/action-items${qs}`);
  },

  createActionItem(
    meetingId: number,
    payload: {
      title: string;
      description?: string;
      assignee_name?: string;
      due_date?: string | null;
      priority: ActionPriority;
      status: ActionStatus;
    }
  ): Promise<ActionItem> {
    return request<ActionItem>(`/api/meetings/${meetingId}/action-items`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  updateActionItem(
    itemId: number,
    payload: {
      title?: string;
      description?: string;
      assignee_name?: string | null;
      due_date?: string | null;
      priority?: ActionPriority;
      status?: ActionStatus;
    }
  ): Promise<ActionItem> {
    return request<ActionItem>(`/api/action-items/${itemId}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },

  deleteActionItem(itemId: number): Promise<void> {
    return request<void>(`/api/action-items/${itemId}`, { method: "DELETE" });
  },

  listParticipants(): Promise<Participant[]> {
    return request<Participant[]>("/api/participants");
  },

  listTags(): Promise<Tag[]> {
    return request<Tag[]>("/api/tags");
  },

  addMeetingTag(meetingId: number, name: string): Promise<Tag[]> {
    return request<Tag[]>(`/api/meetings/${meetingId}/tags`, {
      method: "POST",
      body: JSON.stringify({ name }),
    });
  },

  removeMeetingTag(meetingId: number, tagId: number): Promise<void> {
    return request<void>(`/api/meetings/${meetingId}/tags/${tagId}`, {
      method: "DELETE",
    });
  },

  listComments(meetingId: number): Promise<CommentItem[]> {
    return request<CommentItem[]>(`/api/meetings/${meetingId}/comments`);
  },

  createComment(
    meetingId: number,
    payload: { segment_id?: number | null; author_name?: string; content: string; highlight_text?: string | null }
  ): Promise<CommentItem> {
    return request<CommentItem>(`/api/meetings/${meetingId}/comments`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  deleteComment(commentId: number): Promise<void> {
    return request<void>(`/api/comments/${commentId}`, { method: "DELETE" });
  },

  globalSearch(q: string): Promise<GlobalSearchResponse> {
    return request<GlobalSearchResponse>(`/api/search?q=${encodeURIComponent(q)}`);
  },

  askAI(meetingId: number, question: string): Promise<AskAIResponse> {
    return request<AskAIResponse>(`/api/meetings/${meetingId}/ask`, {
      method: "POST",
      body: JSON.stringify({ question }),
    });
  },

  getExportUrl(meetingId: number, format: "md" | "txt"): string {
    return `${API_BASE_URL}/api/meetings/${meetingId}/export?format=${format}`;
  },

  getIntelligence(meetingId: number): Promise<MeetingIntelligence> {
    return request<MeetingIntelligence>(`/api/meetings/${meetingId}/intelligence`);
  },

  updateTranscriptSegment(
    meetingId: number,
    segmentId: number,
    payload: { speaker_name?: string; text?: string }
  ): Promise<TranscriptSegment> {
    return request<TranscriptSegment>(
      `/api/meetings/${meetingId}/transcript/${segmentId}`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      }
    );
  },

  listSoundbites(meetingId: number): Promise<Soundbite[]> {
    return request<Soundbite[]>(`/api/meetings/${meetingId}/soundbites`);
  },

  createSoundbite(
    meetingId: number,
    payload: {
      title: string;
      start_time: number;
      end_time: number;
      segment_id?: number | null;
      speaker_name?: string | null;
    }
  ): Promise<Soundbite> {
    return request<Soundbite>(`/api/meetings/${meetingId}/soundbites`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  deleteSoundbite(soundbiteId: number): Promise<void> {
    return request<void>(`/api/soundbites/${soundbiteId}`, { method: "DELETE" });
  },
};

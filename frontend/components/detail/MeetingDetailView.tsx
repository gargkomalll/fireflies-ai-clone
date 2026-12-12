"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  BarChart3,
  Calendar,
  Check,
  CheckSquare,
  Clock,
  Download,
  FileText,
  MessageSquare,
  MoreVertical,
  Pencil,
  Plus,
  Printer,
  Scissors,
  Share2,
  Sparkles,
  Tag as TagIcon,
  Trash2,
  Upload,
  Video,
  X,
} from "lucide-react";
import { api } from "@/lib/api";
import {
  formatDuration,
  formatMeetingDateTime,
  formatSourceLabel,
  getInitials,
} from "@/lib/format";
import { useMeetingPlayer } from "@/hooks/useMeetingPlayer";
import { useToast } from "@/hooks/useToast";
import type {
  ActionItem,
  CommentItem,
  MeetingDetail,
  MeetingIntelligence,
  MeetingSummary,
  Soundbite,
  TranscriptSegment,
} from "@/types/meeting";
import { AppShell } from "@/components/layout/AppShell";
import { Tabs } from "@/components/ui/Tabs";
import { Skeleton } from "@/components/ui/Skeleton";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { MeetingFormModal } from "@/components/meetings/MeetingFormModal";
import { AudioPlayer } from "./AudioPlayer";
import { TranscriptPanel } from "./TranscriptPanel";
import { SummarySection } from "./SummarySection";
import { ActionItemsSection } from "./ActionItemsSection";
import { AskAIPanel } from "./AskAIPanel";
import { CommentsPanel } from "./CommentsPanel";
import {
  ActiveIntelligenceFilter,
  ConversationIntelligencePanel,
} from "./ConversationIntelligencePanel";
import { SoundbitesPanel } from "./SoundbitesPanel";
import { ShareModal } from "./ShareModal";

interface MeetingDetailViewProps {
  meetingId: number;
}

export function MeetingDetailView({ meetingId }: MeetingDetailViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();

  const [meeting, setMeeting] = useState<MeetingDetail | null>(null);
  const [segments, setSegments] = useState<TranscriptSegment[]>([]);
  const [summary, setSummary] = useState<MeetingSummary | null>(null);
  const [actionItems, setActionItems] = useState<ActionItem[]>([]);
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [intelligence, setIntelligence] = useState<MeetingIntelligence | null>(null);
  const [soundbites, setSoundbites] = useState<Soundbite[]>([]);
  const [smartFilter, setSmartFilter] = useState<ActiveIntelligenceFilter | null>(null);
  const [clipSegment, setClipSegment] = useState<TranscriptSegment | null>(null);
  const [shareOpen, setShareOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState("");
  const [rightTab, setRightTab] = useState("summary");
  const [mobileTab, setMobileTab] = useState("summary");

  const [menuOpen, setMenuOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [tagInputOpen, setTagInputOpen] = useState(false);
  const [tagDraft, setTagDraft] = useState("");
  const [highlightedSegment, setHighlightedSegment] =
    useState<TranscriptSegment | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [m, tr, sm, ai, cm, intel, sbs] = await Promise.all([
        api.getMeeting(meetingId),
        api.getTranscript(meetingId),
        api.getSummary(meetingId),
        api.getActionItems(meetingId),
        api.listComments(meetingId),
        api.getIntelligence(meetingId),
        api.listSoundbites(meetingId),
      ]);
      setMeeting(m);
      setTitleDraft(m.title);
      setSegments(tr);
      setSummary(sm);
      setActionItems(ai);
      setComments(cm);
      setIntelligence(intel);
      setSoundbites(sbs);
    } catch (errObj) {
      setError(errObj instanceof Error ? errObj.message : "Meeting not found");
    } finally {
      setLoading(false);
    }
  }, [meetingId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const player = useMeetingPlayer(meeting?.duration_seconds || 0, segments);

  // Seek automatically if URL contains ?t=seconds (from Global Search)
  useEffect(() => {
    const tParam = searchParams.get("t");
    if (tParam && segments.length > 0) {
      const sec = Number(tParam);
      if (Number.isFinite(sec) && sec >= 0) {
        player.seekTo(sec);
        setMobileTab("transcript");
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, segments.length]);

  const activeSpeaker = useMemo(() => {
    const found = segments.find((s) => s.id === player.activeSegmentId);
    return found?.speaker_name;
  }, [segments, player.activeSegmentId]);

  const refreshActionItems = async () => {
    const ai = await api.getActionItems(meetingId);
    setActionItems(ai);
  };

  const refreshComments = async () => {
    const cm = await api.listComments(meetingId);
    setComments(cm);
  };

  const handleSaveTitle = async () => {
    if (!meeting || !titleDraft.trim()) return;
    if (titleDraft.trim() === meeting.title) {
      setEditingTitle(false);
      return;
    }
    try {
      const updated = await api.updateMeeting(meeting.id, {
        title: titleDraft.trim(),
      });
      setMeeting(updated);
      setEditingTitle(false);
      showToast({ type: "success", title: "Meeting title updated" });
    } catch (errObj) {
      showToast({
        type: "error",
        title: "Update failed",
        description: errObj instanceof Error ? errObj.message : "Error",
      });
    }
  };

  const handleAddTag = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!meeting || !tagDraft.trim()) return;
    try {
      const nextTags = await api.addMeetingTag(meeting.id, tagDraft.trim());
      setMeeting({ ...meeting, tags: nextTags });
      setTagDraft("");
      setTagInputOpen(false);
      showToast({ type: "success", title: "Tag added" });
    } catch {
      showToast({ type: "error", title: "Could not add tag" });
    }
  };

  const handleRemoveTag = async (tagId: number) => {
    if (!meeting) return;
    try {
      await api.removeMeetingTag(meeting.id, tagId);
      setMeeting({
        ...meeting,
        tags: meeting.tags.filter((t) => t.id !== tagId),
      });
    } catch {
      showToast({ type: "error", title: "Could not remove tag" });
    }
  };

  const handleReplaceTranscript = async (file: File | null) => {
    if (!file || !meeting) return;
    try {
      await api.uploadTranscriptToMeeting(meeting.id, file);
      await loadAll();
      showToast({
        type: "success",
        title: "Transcript replaced",
        description: `Updated transcript & summary from ${file.name}.`,
      });
    } catch (errObj) {
      showToast({
        type: "error",
        title: "Upload failed",
        description: errObj instanceof Error ? errObj.message : "Invalid file",
      });
    }
  };

  const handleDelete = async () => {
    if (!meeting) return;
    setDeleting(true);
    try {
      await api.deleteMeeting(meeting.id);
      showToast({
        type: "success",
        title: "Meeting deleted",
        description: `"${meeting.title}" was removed.`,
      });
      router.push("/meetings");
    } catch (errObj) {
      showToast({
        type: "error",
        title: "Delete failed",
        description: errObj instanceof Error ? errObj.message : "Error",
      });
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <AppShell title="Meeting Detail">
        <div className="space-y-4">
          <Skeleton className="h-24 w-full rounded-xl" />
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <Skeleton className="h-[520px] rounded-xl lg:col-span-7" />
            <Skeleton className="h-[520px] rounded-xl lg:col-span-5" />
          </div>
        </div>
      </AppShell>
    );
  }

  if (error || !meeting) {
    return (
      <AppShell title="Meeting Not Found">
        <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Meeting unavailable
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {error || "This meeting may have been deleted."}
          </p>
          <Link
            href="/meetings"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Meetings
          </Link>
        </div>
      </AppShell>
    );
  }

  const rightTabs = [
    { id: "summary", label: "Summary", icon: <Sparkles className="h-3.5 w-3.5" /> },
    {
      id: "intelligence",
      label: "Smart Search",
      icon: <BarChart3 className="h-3.5 w-3.5" />,
    },
    {
      id: "actions",
      label: "Actions",
      badge: actionItems.length,
      icon: <CheckSquare className="h-3.5 w-3.5" />,
    },
    {
      id: "soundbites",
      label: "Clips",
      badge: soundbites.length,
      icon: <Scissors className="h-3.5 w-3.5" />,
    },
    { id: "ask", label: "Ask AI", icon: <Sparkles className="h-3.5 w-3.5" /> },
    {
      id: "comments",
      label: "Notes",
      badge: comments.length,
      icon: <MessageSquare className="h-3.5 w-3.5" />,
    },
  ];

  const mobileTabs = [
    { id: "summary", label: "Summary", icon: <Sparkles className="h-3.5 w-3.5" /> },
    {
      id: "transcript",
      label: "Transcript",
      badge: segments.length,
      icon: <FileText className="h-3.5 w-3.5" />,
    },
    {
      id: "intelligence",
      label: "Smart Search",
      icon: <BarChart3 className="h-3.5 w-3.5" />,
    },
    {
      id: "actions",
      label: "Actions",
      badge: actionItems.length,
      icon: <CheckSquare className="h-3.5 w-3.5" />,
    },
    {
      id: "soundbites",
      label: "Clips",
      badge: soundbites.length,
      icon: <Scissors className="h-3.5 w-3.5" />,
    },
    { id: "ask", label: "Ask AI", icon: <Sparkles className="h-3.5 w-3.5" /> },
    {
      id: "comments",
      label: "Notes",
      badge: comments.length,
      icon: <MessageSquare className="h-3.5 w-3.5" />,
    },
  ];

  const handleSeek = (sec: number) => {
    player.seekTo(sec);
  };

  const handleSelectSmartFilter = (filter: ActiveIntelligenceFilter | null) => {
    setSmartFilter(filter);
    if (filter && filter.segmentIds.length > 0) {
      const firstSeg = segments.find((s) => s.id === filter.segmentIds[0]);
      if (firstSeg) player.seekTo(firstSeg.start_time);
    }
  };

  const handleUpdateSegment = async (
    segmentId: number,
    payload: { speaker_name: string; text: string }
  ) => {
    try {
      const updated = await api.updateTranscriptSegment(meeting.id, segmentId, payload);
      setSegments((prev) => prev.map((s) => (s.id === segmentId ? updated : s)));
      const intel = await api.getIntelligence(meeting.id);
      setIntelligence(intel);
      showToast({ type: "success", title: "Transcript line updated" });
    } catch (errObj) {
      showToast({
        type: "error",
        title: "Could not update segment",
        description: errObj instanceof Error ? errObj.message : "Error",
      });
    }
  };

  const refreshSoundbites = async () => {
    const sbs = await api.listSoundbites(meeting.id);
    setSoundbites(sbs);
  };

  return (
    <AppShell title={meeting.title}>
      <div className="space-y-5">
        {/* Top Meeting Header Card */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <Link
                href="/meetings"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-brand-600 dark:text-slate-400"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Meetings
              </Link>

              <div className="mt-2 flex items-center gap-2">
                {editingTitle ? (
                  <div className="flex w-full max-w-xl items-center gap-2">
                    <input
                      type="text"
                      autoFocus
                      value={titleDraft}
                      onChange={(e) => setTitleDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleSaveTitle();
                        if (e.key === "Escape") {
                          setTitleDraft(meeting.title);
                          setEditingTitle(false);
                        }
                      }}
                      className="flex-1 rounded-lg border border-brand-400 bg-white px-3 py-1.5 text-lg font-bold text-slate-900 focus:outline-none dark:bg-slate-800 dark:text-slate-100"
                    />
                    <button
                      type="button"
                      onClick={handleSaveTitle}
                      className="rounded-lg bg-brand-600 p-2 text-white hover:bg-brand-700"
                    >
                      <Check className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTitleDraft(meeting.title);
                        setEditingTitle(false);
                      }}
                      className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-50 dark:border-slate-700"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                      {meeting.title}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setEditingTitle(true)}
                      aria-label="Edit meeting title"
                      className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />
                  {formatMeetingDateTime(meeting.meeting_date)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" />
                  {formatDuration(meeting.duration_seconds)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Video className="h-3.5 w-3.5" />
                  {formatSourceLabel(meeting.source_type)}
                </span>
              </div>

              {/* Participants & Tags */}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {meeting.participants.map((p) => (
                  <span
                    key={p.id}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 py-0.5 pl-1 pr-2.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <span
                      className="flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-semibold text-white"
                      style={{ backgroundColor: p.avatar_color }}
                    >
                      {getInitials(p.name)}
                    </span>
                    {p.name}
                  </span>
                ))}

                {meeting.tags.map((tag) => (
                  <span
                    key={tag.id}
                    className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium"
                    style={{
                      backgroundColor: `${tag.color}18`,
                      color: tag.color,
                    }}
                  >
                    <TagIcon className="h-3 w-3" />
                    {tag.name}
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag.id)}
                      aria-label={`Remove ${tag.name}`}
                      className="ml-0.5 rounded-full hover:opacity-75"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}

                {tagInputOpen ? (
                  <form onSubmit={handleAddTag} className="inline-flex items-center gap-1">
                    <input
                      type="text"
                      autoFocus
                      value={tagDraft}
                      onChange={(e) => setTagDraft(e.target.value)}
                      placeholder="Tag name"
                      className="w-24 rounded-full border border-brand-300 px-2.5 py-0.5 text-xs focus:outline-none dark:bg-slate-800 dark:text-slate-100"
                    />
                    <button
                      type="submit"
                      className="rounded-full bg-brand-600 px-2 py-0.5 text-[11px] font-medium text-white"
                    >
                      Add
                    </button>
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={() => setTagInputOpen(true)}
                    className="inline-flex items-center gap-1 rounded-full border border-dashed border-slate-300 px-2.5 py-0.5 text-xs text-slate-500 hover:border-brand-400 hover:text-brand-600 dark:border-slate-700"
                  >
                    <Plus className="h-3 w-3" />
                    Tag
                  </button>
                )}
              </div>
            </div>

            {/* Header Actions */}
            <div className="relative flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShareOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-brand-700"
              >
                <Share2 className="h-3.5 w-3.5" />
                Share
              </button>
              <a
                href={api.getExportUrl(meeting.id, "md")}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <Download className="h-3.5 w-3.5" />
                Export .md
              </a>

              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                aria-label="More meeting actions"
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <MoreVertical className="h-4 w-4" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 top-10 z-20 w-52 rounded-xl border border-slate-200 bg-white py-1 shadow-lg dark:border-slate-700 dark:bg-slate-900">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setEditModalOpen(true);
                    }}
                    className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <Pencil className="h-3.5 w-3.5 text-slate-400" />
                    Edit Meeting Metadata
                  </button>

                  <label className="flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800">
                    <Upload className="h-3.5 w-3.5 text-slate-400" />
                    Replace Transcript (.txt/.vtt/.json)
                    <input
                      type="file"
                      accept=".txt,.vtt,.json"
                      className="hidden"
                      onChange={(e) => {
                        setMenuOpen(false);
                        handleReplaceTranscript(e.target.files?.[0] || null);
                      }}
                    />
                  </label>

                  <a
                    href={api.getExportUrl(meeting.id, "md")}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <Download className="h-3.5 w-3.5 text-slate-400" />
                    Download Markdown (.md)
                  </a>

                  <a
                    href={api.getExportUrl(meeting.id, "txt")}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <FileText className="h-3.5 w-3.5 text-slate-400" />
                    Download Plain Text (.txt)
                  </a>

                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      window.print();
                    }}
                    className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <Printer className="h-3.5 w-3.5 text-slate-400" />
                    Print / Save PDF
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setDeleteOpen(true);
                    }}
                    className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/30"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete Meeting
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile / Tablet Stacked View (< lg) */}
        <div className="space-y-4 lg:hidden">
          <AudioPlayer
            currentTime={player.currentTime}
            duration={player.duration}
            isPlaying={player.isPlaying}
            playbackRate={player.playbackRate}
            isMuted={player.isMuted}
            volume={player.volume}
            activeSpeaker={activeSpeaker}
            activeRange={player.activeRange}
            onClearRange={player.clearRange}
            onTogglePlay={player.togglePlay}
            onSeek={handleSeek}
            onRateChange={player.setPlaybackRate}
            onToggleMute={player.toggleMute}
            onVolumeChange={player.setVolume}
          />

          <Tabs tabs={mobileTabs} activeTab={mobileTab} onChange={setMobileTab} />

          {mobileTab === "summary" && (
            <SummarySection
              summary={summary}
              currentTime={player.currentTime}
              onSeek={(sec) => {
                handleSeek(sec);
                setMobileTab("transcript");
              }}
            />
          )}
          {mobileTab === "transcript" && (
            <TranscriptPanel
              segments={segments}
              participants={meeting.participants}
              activeSegmentId={player.activeSegmentId}
              smartFilter={smartFilter}
              onClearSmartFilter={() => setSmartFilter(null)}
              onSeekToSegment={(seg) => handleSeek(seg.start_time)}
              onCommentSegment={(seg) => {
                setHighlightedSegment(seg);
                setMobileTab("comments");
              }}
              onClipSoundbite={(seg) => {
                setClipSegment(seg);
                setMobileTab("soundbites");
              }}
              onUpdateSegment={handleUpdateSegment}
            />
          )}
          {mobileTab === "intelligence" && (
            <ConversationIntelligencePanel
              intelligence={intelligence}
              activeFilter={smartFilter}
              onSelectFilter={(f) => {
                handleSelectSmartFilter(f);
                if (f) setMobileTab("transcript");
              }}
            />
          )}
          {mobileTab === "actions" && (
            <ActionItemsSection
              meetingId={meeting.id}
              items={actionItems}
              participants={meeting.participants}
              onRefresh={refreshActionItems}
            />
          )}
          {mobileTab === "soundbites" && (
            <SoundbitesPanel
              meetingId={meeting.id}
              durationSeconds={player.duration}
              soundbites={soundbites}
              prefillSegment={clipSegment}
              activeRange={player.activeRange}
              onClearPrefill={() => setClipSegment(null)}
              onPlayRange={player.playRange}
              onClearRange={player.clearRange}
              onRefresh={refreshSoundbites}
            />
          )}
          {mobileTab === "ask" && (
            <AskAIPanel meetingId={meeting.id} onSeek={handleSeek} />
          )}
          {mobileTab === "comments" && (
            <CommentsPanel
              meetingId={meeting.id}
              comments={comments}
              highlightedSegment={highlightedSegment}
              onClearHighlight={() => setHighlightedSegment(null)}
              onRefresh={refreshComments}
            />
          )}
        </div>

        {/* Desktop Split-Panel Layout (>= lg) */}
        <div className="hidden lg:grid lg:grid-cols-12 lg:items-start lg:gap-6">
          {/* Left Panel: Synced Audio Player + Interactive Transcript */}
          <div className="space-y-4 lg:col-span-7">
            <AudioPlayer
              currentTime={player.currentTime}
              duration={player.duration}
              isPlaying={player.isPlaying}
              playbackRate={player.playbackRate}
              isMuted={player.isMuted}
              volume={player.volume}
              activeSpeaker={activeSpeaker}
              activeRange={player.activeRange}
              onClearRange={player.clearRange}
              onTogglePlay={player.togglePlay}
              onSeek={handleSeek}
              onRateChange={player.setPlaybackRate}
              onToggleMute={player.toggleMute}
              onVolumeChange={player.setVolume}
            />

            <TranscriptPanel
              segments={segments}
              participants={meeting.participants}
              activeSegmentId={player.activeSegmentId}
              smartFilter={smartFilter}
              onClearSmartFilter={() => setSmartFilter(null)}
              onSeekToSegment={(seg) => handleSeek(seg.start_time)}
              onCommentSegment={(seg) => {
                setHighlightedSegment(seg);
                setRightTab("comments");
              }}
              onClipSoundbite={(seg) => {
                setClipSegment(seg);
                setRightTab("soundbites");
              }}
              onUpdateSegment={handleUpdateSegment}
            />
          </div>

          {/* Right Panel: Summary / Smart Search / Actions / Soundbites / Ask AI / Notes */}
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-xl border border-slate-200 bg-white px-2 pt-1 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <Tabs tabs={rightTabs} activeTab={rightTab} onChange={setRightTab} />
            </div>

            {rightTab === "summary" && (
              <SummarySection
                summary={summary}
                currentTime={player.currentTime}
                onSeek={handleSeek}
              />
            )}

            {rightTab === "intelligence" && (
              <ConversationIntelligencePanel
                intelligence={intelligence}
                activeFilter={smartFilter}
                onSelectFilter={handleSelectSmartFilter}
              />
            )}

            {rightTab === "actions" && (
              <ActionItemsSection
                meetingId={meeting.id}
                items={actionItems}
                participants={meeting.participants}
                onRefresh={refreshActionItems}
              />
            )}

            {rightTab === "soundbites" && (
              <SoundbitesPanel
                meetingId={meeting.id}
                durationSeconds={player.duration}
                soundbites={soundbites}
                prefillSegment={clipSegment}
                activeRange={player.activeRange}
                onClearPrefill={() => setClipSegment(null)}
                onPlayRange={player.playRange}
                onClearRange={player.clearRange}
                onRefresh={refreshSoundbites}
              />
            )}

            {rightTab === "ask" && (
              <AskAIPanel meetingId={meeting.id} onSeek={handleSeek} />
            )}

            {rightTab === "comments" && (
              <CommentsPanel
                meetingId={meeting.id}
                comments={comments}
                highlightedSegment={highlightedSegment}
                onClearHighlight={() => setHighlightedSegment(null)}
                onRefresh={refreshComments}
              />
            )}
          </div>
        </div>
      </div>

      <ShareModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        meetingTitle={meeting.title}
        meetingId={meeting.id}
      />

      <MeetingFormModal
        open={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        editingMeeting={meeting}
        onSaved={loadAll}
      />

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Meeting"
        message={`Permanently delete "${meeting.title}"? All transcript segments, AI summaries, comments, and action items will be removed.`}
      />
    </AppShell>
  );
}

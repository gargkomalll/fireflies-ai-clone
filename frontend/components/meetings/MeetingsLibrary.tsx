"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  Bot,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileAudio,
  Plus,
  RefreshCw,
  Upload,
  Users,
} from "lucide-react";
import { api } from "@/lib/api";
import { formatTotalHours } from "@/lib/format";
import { useToast } from "@/hooks/useToast";
import type {
  MeetingListItem,
  MeetingStats,
  Participant,
  Tag,
} from "@/types/meeting";
import { AppShell } from "@/components/layout/AppShell";
import { SearchBar } from "@/components/ui/SearchBar";
import { EmptyState } from "@/components/ui/EmptyState";
import { MeetingsLibrarySkeleton } from "@/components/ui/Skeleton";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { MeetingRow } from "./MeetingRow";
import { UploadTranscriptModal } from "./UploadTranscriptModal";
import { MeetingFormModal } from "./MeetingFormModal";
import { AddToLiveMeetingModal } from "./AddToLiveMeetingModal";

export function MeetingsLibrary() {
  const router = useRouter();
  const { showToast } = useToast();

  const [meetings, setMeetings] = useState<MeetingListItem[]>([]);
  const [stats, setStats] = useState<MeetingStats | null>(null);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);

  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [participantId, setParticipantId] = useState<string>("all");
  const [sourceType, setSourceType] = useState<string>("all");
  const [selectedTag, setSelectedTag] = useState<string>("all");
  const [dateRange, setDateRange] = useState<string>("all");
  const [sort, setSort] = useState<string>("newest");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [uploadOpen, setUploadOpen] = useState(false);
  const [liveModalOpen, setLiveModalOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingMeeting, setEditingMeeting] = useState<MeetingListItem | null>(null);
  const [deletingMeeting, setDeletingMeeting] = useState<MeetingListItem | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setDebouncedQuery(query);
      setPage(1);
    }, 250);
    return () => window.clearTimeout(t);
  }, [query]);

  const loadFacets = useCallback(async () => {
    try {
      const [p, t] = await Promise.all([api.listParticipants(), api.listTags()]);
      setParticipants(p);
      setTags(t);
    } catch {
      // non-fatal facet load
    }
  }, []);

  const loadMeetings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let dateFrom: string | undefined;
      if (dateRange === "7d") {
        dateFrom = new Date(Date.now() - 7 * 86400 * 1000).toISOString();
      } else if (dateRange === "30d") {
        dateFrom = new Date(Date.now() - 30 * 86400 * 1000).toISOString();
      }

      const res = await api.listMeetings({
        q: debouncedQuery || undefined,
        participant_id: participantId !== "all" ? Number(participantId) : undefined,
        source_type: sourceType !== "all" ? sourceType : undefined,
        tag: selectedTag !== "all" ? selectedTag : undefined,
        date_from: dateFrom,
        sort,
        page,
        page_size: 8,
      });

      setMeetings(res.items);
      setStats(res.stats);
      setTotalPages(res.total_pages);
      setTotalCount(res.total);
    } catch (errObj) {
      setError(errObj instanceof Error ? errObj.message : "Failed to load meetings");
    } finally {
      setLoading(false);
    }
  }, [debouncedQuery, participantId, sourceType, selectedTag, dateRange, sort, page]);

  useEffect(() => {
    loadFacets();
  }, [loadFacets]);

  useEffect(() => {
    loadMeetings();
  }, [loadMeetings]);

  const clearFilters = () => {
    setQuery("");
    setDebouncedQuery("");
    setParticipantId("all");
    setSourceType("all");
    setSelectedTag("all");
    setDateRange("all");
    setSort("newest");
    setPage(1);
  };

  const handleConfirmDelete = async () => {
    if (!deletingMeeting) return;
    setDeleteLoading(true);
    try {
      await api.deleteMeeting(deletingMeeting.id);
      showToast({
        type: "success",
        title: "Meeting deleted",
        description: `Removed "${deletingMeeting.title}" and its transcript.`,
      });
      setDeletingMeeting(null);
      await loadMeetings();
      await loadFacets();
    } catch (errObj) {
      showToast({
        type: "error",
        title: "Delete failed",
        description: errObj instanceof Error ? errObj.message : "Could not delete meeting",
      });
    } finally {
      setDeleteLoading(false);
    }
  };

  const hasActiveFilters =
    Boolean(debouncedQuery) ||
    participantId !== "all" ||
    sourceType !== "all" ||
    selectedTag !== "all" ||
    dateRange !== "all";

  return (
    <AppShell title="Meetings">
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Meetings Library
            </h2>
            <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
              Browse transcripts, AI summaries, chapters, and action items across your team.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setLiveModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Bot className="h-4 w-4 text-brand-600" />
              Add to Live
            </button>
            <button
              type="button"
              onClick={() => setUploadOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Upload className="h-4 w-4 text-slate-500" />
              Upload Transcript
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingMeeting(null);
                setFormOpen(true);
              }}
              className="ff-btn-primary inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium"
            >
              <Plus className="h-4 w-4" />
              New Meeting
            </button>
          </div>
        </div>

        {/* Loading Skeleton */}
        {loading && !stats && <MeetingsLibrarySkeleton />}

        {/* Stat Cards */}
        {stats && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="ff-card animate-fade-up p-4 hover:-translate-y-0.5 hover:border-brand-400/50">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Total Meetings
                </span>
                <span className="rounded-lg bg-brand-50 p-1.5 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                  <FileAudio className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                {stats.total_meetings}
              </p>
              <p className="mt-0.5 text-xs text-slate-400">Stored in SQLite</p>
            </div>

            <div className="ff-card animate-fade-up p-4 hover:-translate-y-0.5 hover:border-brand-400/50" style={{ animationDelay: "60ms" }}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Total Duration
                </span>
                <span className="rounded-lg bg-brand-50 p-1.5 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                  <Clock className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                {formatTotalHours(stats.total_duration_seconds)}
              </p>
              <p className="mt-0.5 text-xs text-slate-400">Recorded meeting audio</p>
            </div>

            <div className="ff-card animate-fade-up p-4 hover:-translate-y-0.5 hover:border-brand-400/50" style={{ animationDelay: "120ms" }}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Participants
                </span>
                <span className="rounded-lg bg-brand-50 p-1.5 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                  <Users className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                {stats.total_participants}
              </p>
              <p className="mt-0.5 text-xs text-slate-400">Unique team speakers</p>
            </div>

            <div className="ff-card animate-fade-up p-4 hover:-translate-y-0.5 hover:border-brand-400/50" style={{ animationDelay: "180ms" }}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Recent Activity (7d)
                </span>
                <span className="rounded-lg bg-brand-50 p-1.5 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                  <Activity className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                {stats.recent_meetings_7d}
              </p>
              <p className="mt-0.5 text-xs text-slate-400">
                {stats.pending_action_items} open action items
              </p>
            </div>
          </div>
        )}

        {/* Filter & Search Bar */}
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <SearchBar
              value={query}
              onChange={setQuery}
              placeholder="Search by meeting title or participant..."
              className="flex-1"
            />
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Filter by participant"
                value={participantId}
                onChange={(e) => {
                  setParticipantId(e.target.value);
                  setPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <option value="all">All Participants</option>
                {participants.map((p) => (
                  <option key={p.id} value={String(p.id)}>
                    {p.name}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by date"
                value={dateRange}
                onChange={(e) => {
                  setDateRange(e.target.value);
                  setPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <option value="all">Any Date</option>
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
              </select>

              <select
                aria-label="Filter by source"
                value={sourceType}
                onChange={(e) => {
                  setSourceType(e.target.value);
                  setPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <option value="all">All Sources</option>
                <option value="zoom">Zoom</option>
                <option value="google_meet">Google Meet</option>
                <option value="teams">MS Teams</option>
                <option value="upload">Uploaded</option>
                <option value="manual">Manual Note</option>
              </select>

              <select
                aria-label="Filter by tag"
                value={selectedTag}
                onChange={(e) => {
                  setSelectedTag(e.target.value);
                  setPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <option value="all">All Tags</option>
                {tags.map((t) => (
                  <option key={t.id} value={t.name}>
                    {t.name}
                  </option>
                ))}
              </select>

              <select
                aria-label="Sort meetings"
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="duration_desc">Longest duration</option>
                <option value="title_asc">Title (A–Z)</option>
              </select>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="rounded-lg px-2.5 py-2 text-xs font-medium text-brand-600 hover:bg-brand-50 dark:text-brand-200 dark:hover:bg-brand-500/10"
                >
                  Reset
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="flex flex-col items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-5 py-4 sm:flex-row dark:border-rose-900 dark:bg-rose-950/30">
            <div>
              <p className="text-sm font-semibold text-rose-800 dark:text-rose-200">
                Could not load meetings
              </p>
              <p className="text-xs text-rose-600 dark:text-rose-300">{error}</p>
            </div>
            <button
              type="button"
              onClick={loadMeetings}
              className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-700"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        )}

        {/* Meetings Table / List */}
        {!error && !loading && meetings.length === 0 && (
          <EmptyState
            title={hasActiveFilters ? "No matching meetings" : "No meetings yet"}
            description={
              hasActiveFilters
                ? "Try clearing your search query or adjusting your filters."
                : "Upload a transcript file (.txt, .vtt, .json) or create a meeting manually to get started."
            }
            action={
              hasActiveFilters ? (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  Clear filters
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setUploadOpen(true)}
                  className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
                >
                  Upload Transcript
                </button>
              )
            }
          />
        )}

        {!error && meetings.length > 0 && (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-5 py-2.5 text-xs font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
              <span>
                Showing {meetings.length} of {totalCount} meetings
              </span>
              <span>Click any row to open synced player & summary</span>
            </div>

            <div className={loading ? "opacity-60 transition-opacity" : ""}>
              {meetings.map((meeting) => (
                <MeetingRow
                  key={meeting.id}
                  meeting={meeting}
                  onEdit={(m) => {
                    setEditingMeeting(m);
                    setFormOpen(true);
                  }}
                  onDelete={(m) => setDeletingMeeting(m)}
                />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 dark:border-slate-800">
                <span className="text-xs text-slate-500">
                  Page {page} of {totalPages}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Prev
                  </button>
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Next
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <UploadTranscriptModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onUploaded={(created) => {
          router.push(`/meetings/${created.id}`);
        }}
      />

      <MeetingFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingMeeting(null);
        }}
        editingMeeting={editingMeeting}
        onSaved={async () => {
          await loadMeetings();
          await loadFacets();
        }}
      />

      <AddToLiveMeetingModal
        open={liveModalOpen}
        onClose={() => setLiveModalOpen(false)}
      />

      <ConfirmDialog
        open={Boolean(deletingMeeting)}
        onClose={() => setDeletingMeeting(null)}
        onConfirm={handleConfirmDelete}
        loading={deleteLoading}
        title="Delete Meeting"
        message={`Are you sure you want to permanently delete "${deletingMeeting?.title}"? This will cascade-delete its transcript segments, AI summary, and action items.`}
      />
    </AppShell>
  );
}

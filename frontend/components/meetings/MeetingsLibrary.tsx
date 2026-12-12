"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  RefreshCw,
  X,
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
import { PageHeader, StatStrip } from "@/components/ui/PageHeader";
import { SearchBar } from "@/components/ui/SearchBar";
import { EmptyState } from "@/components/ui/EmptyState";
import { MeetingsLibrarySkeleton } from "@/components/ui/Skeleton";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { MeetingRow } from "./MeetingRow";
import { MeetingFormModal } from "./MeetingFormModal";

function getDateBucket(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfItem = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diffDays = Math.round(
    (startOfToday.getTime() - startOfItem.getTime()) / 86400000
  );
  if (diffDays <= 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays <= 7) return "This week";
  return "Earlier";
}

export function MeetingsLibrary() {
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
  const [onlyOpenActions, setOnlyOpenActions] = useState(false);
  const [savedView, setSavedView] = useState("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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
      // non-fatal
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
        page_size: 12,
      });

      setMeetings(res.items);
      setStats(res.stats);
      setTotalPages(res.total_pages);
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
    setOnlyOpenActions(false);
    setSavedView("all");
    setPage(1);
  };

  const applySavedView = (view: string) => {
    setSavedView(view);
    setPage(1);
    if (view === "open_actions") {
      setOnlyOpenActions(true);
      setDateRange("all");
      setSelectedTag("all");
    } else if (view === "recent_7d") {
      setOnlyOpenActions(false);
      setDateRange("7d");
      setSelectedTag("all");
    } else if (view === "product") {
      setOnlyOpenActions(false);
      setDateRange("all");
      setSelectedTag("Product");
    } else {
      clearFilters();
    }
  };

  const visibleMeetings = useMemo(() => {
    if (!onlyOpenActions) return meetings;
    return meetings.filter(
      (m) => m.action_items_count > m.completed_action_items_count
    );
  }, [meetings, onlyOpenActions]);

  const groupedMeetings = useMemo(() => {
    const order = ["Today", "Yesterday", "This week", "Earlier"];
    const map = new Map<string, MeetingListItem[]>();
    for (const m of visibleMeetings) {
      const bucket = getDateBucket(m.meeting_date);
      const list = map.get(bucket) || [];
      list.push(m);
      map.set(bucket, list);
    }
    return order
      .filter((k) => (map.get(k)?.length || 0) > 0)
      .map((k) => ({ label: k, items: map.get(k)! }));
  }, [visibleMeetings]);

  const activeFilterChips = useMemo(() => {
    const chips: { key: string; label: string; onClear: () => void }[] = [];
    if (debouncedQuery) {
      chips.push({ key: "q", label: `Search: "${debouncedQuery}"`, onClear: () => setQuery("") });
    }
    if (onlyOpenActions) {
      chips.push({ key: "open", label: "Has open action items", onClear: () => setOnlyOpenActions(false) });
    }
    if (participantId !== "all") {
      const name = participants.find((p) => String(p.id) === participantId)?.name || "Speaker";
      chips.push({ key: "p", label: `Speaker: ${name}`, onClear: () => setParticipantId("all") });
    }
    if (sourceType !== "all") {
      chips.push({ key: "src", label: `Platform: ${sourceType}`, onClear: () => setSourceType("all") });
    }
    if (selectedTag !== "all") {
      chips.push({ key: "tag", label: `Tag: ${selectedTag}`, onClear: () => setSelectedTag("all") });
    }
    if (dateRange !== "all") {
      chips.push({ key: "date", label: dateRange === "7d" ? "Last 7 days" : "Last 30 days", onClear: () => setDateRange("all") });
    }
    return chips;
  }, [debouncedQuery, onlyOpenActions, participantId, participants, sourceType, selectedTag, dateRange]);

  const handleConfirmDelete = async () => {
    if (!deletingMeeting) return;
    setDeleteLoading(true);
    try {
      await api.deleteMeeting(deletingMeeting.id);
      showToast({
        type: "success",
        title: "Meeting deleted",
        description: `Removed "${deletingMeeting.title}".`,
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

  return (
    <AppShell title="Meetings">
      <div className="space-y-5">
        <PageHeader
          title="Meetings"
          subtitle="All recorded calls, synced transcripts, AI summaries, and follow-up tasks."
          action={
            <button
              type="button"
              onClick={() => {
                setEditingMeeting(null);
                setFormOpen(true);
              }}
              className="ff-btn-primary inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold"
            >
              <Plus className="h-4 w-4" />
              New meeting
            </button>
          }
        />

        {/* One-line Stat Strip */}
        {stats && (
          <StatStrip
            items={[
              { label: "meetings", value: stats.total_meetings },
              { label: "recorded", value: formatTotalHours(stats.total_duration_seconds) },
              { label: "speakers", value: stats.total_participants },
              {
                label: "open action items",
                value: stats.pending_action_items,
                active: onlyOpenActions,
                onClick: () => setOnlyOpenActions((v) => !v),
              },
            ]}
          />
        )}

        {/* Compact Filter Row */}
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
          <SearchBar
            value={query}
            onChange={setQuery}
            placeholder="Filter by title or speaker..."
            className="flex-1"
          />
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Saved views"
              value={savedView}
              onChange={(e) => applySavedView(e.target.value)}
              className="ff-surface rounded-lg px-2.5 py-2 text-xs font-medium text-[var(--ff-ink)]"
            >
              <option value="all">View: All meetings</option>
              <option value="open_actions">View: Open action items</option>
              <option value="recent_7d">View: Last 7 days</option>
              <option value="product">View: Product</option>
            </select>

            <select
              aria-label="Filter by participant"
              value={participantId}
              onChange={(e) => {
                setParticipantId(e.target.value);
                setPage(1);
              }}
              className="ff-surface rounded-lg px-2.5 py-2 text-xs font-medium text-[var(--ff-ink)]"
            >
              <option value="all">All Speakers</option>
              {participants.map((p) => (
                <option key={p.id} value={String(p.id)}>
                  {p.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by source"
              value={sourceType}
              onChange={(e) => {
                setSourceType(e.target.value);
                setPage(1);
              }}
              className="ff-surface rounded-lg px-2.5 py-2 text-xs font-medium text-[var(--ff-ink)]"
            >
              <option value="all">All Platforms</option>
              <option value="zoom">Zoom</option>
              <option value="google_meet">Google Meet</option>
              <option value="teams">MS Teams</option>
              <option value="upload">Uploaded</option>
              <option value="manual">Manual</option>
            </select>

            <select
              aria-label="Filter by tag"
              value={selectedTag}
              onChange={(e) => {
                setSelectedTag(e.target.value);
                setPage(1);
              }}
              className="ff-surface rounded-lg px-2.5 py-2 text-xs font-medium text-[var(--ff-ink)]"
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
              className="ff-surface rounded-lg px-2.5 py-2 text-xs font-medium text-[var(--ff-ink)]"
            >
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="duration_desc">Longest</option>
              <option value="title_asc">A–Z</option>
            </select>
          </div>
        </div>

        {/* Removable Active Filter Chips */}
        {activeFilterChips.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {activeFilterChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={chip.onClear}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#7C5DFA]/30 bg-[#7C5DFA]/10 px-2.5 py-1 text-xs font-medium text-[#7C5DFA] dark:text-[#C4B5FD]"
              >
                <span>{chip.label}</span>
                <X className="h-3 w-3" />
              </button>
            ))}
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-medium text-[var(--ff-muted)] hover:text-[var(--ff-ink)]"
            >
              Clear all
            </button>
          </div>
        )}

        {loading && !stats && <MeetingsLibrarySkeleton />}

        {error && (
          <div className="ff-card flex flex-col items-center justify-between gap-3 border-rose-500/30 p-4 sm:flex-row">
            <div>
              <p className="text-sm font-semibold text-rose-600 dark:text-rose-400">
                Could not load meetings
              </p>
              <p className="text-xs text-[var(--ff-muted)]">{error}</p>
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

        {!error && !loading && visibleMeetings.length === 0 && (
          <EmptyState
            title={activeFilterChips.length > 0 ? "No matching meetings" : "No meetings yet"}
            description={
              activeFilterChips.length > 0
                ? "Try clearing your active filters or searching a different keyword."
                : "Upload a transcript or create a new meeting to get Fred's AI summary and action items."
            }
            action={
              activeFilterChips.length > 0 ? (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="ff-surface rounded-lg px-4 py-2 text-xs font-semibold text-[var(--ff-ink)]"
                >
                  Clear filters
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setFormOpen(true)}
                  className="ff-btn-primary rounded-lg px-4 py-2 text-xs font-semibold"
                >
                  New meeting
                </button>
              )
            }
          />
        )}

        {/* Date-grouped Meetings List with Sticky Headers */}
        {!error && visibleMeetings.length > 0 && (
          <div className="ff-card overflow-hidden">
            {groupedMeetings.map((group) => (
              <div key={group.label}>
                <div className="sticky top-14 z-10 border-b border-[var(--ff-border)] bg-[var(--ff-section)]/95 px-5 py-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--ff-muted)] backdrop-blur">
                  {group.label} · {group.items.length}
                </div>
                <div className={loading ? "opacity-60 transition-opacity" : ""}>
                  {group.items.map((meeting) => (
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
              </div>
            ))}

            {totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-[var(--ff-border)] px-5 py-3">
                <span className="text-xs text-[var(--ff-muted)] tabular-nums">
                  Page {page} of {totalPages}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="ff-surface inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium disabled:opacity-40"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Prev
                  </button>
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="ff-surface inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium disabled:opacity-40"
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

      <ConfirmDialog
        open={Boolean(deletingMeeting)}
        onClose={() => setDeletingMeeting(null)}
        onConfirm={handleConfirmDelete}
        loading={deleteLoading}
        title="Delete Meeting"
        message={`Permanently delete "${deletingMeeting?.title}"? This removes its transcript, summary, and action items.`}
      />
    </AppShell>
  );
}

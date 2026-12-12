"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Clock, CheckSquare, FileText, Loader2, Search } from "lucide-react";
import { api } from "@/lib/api";
import { formatMeetingDate, formatTimestamp } from "@/lib/format";
import type { GlobalSearchHit } from "@/types/meeting";
import { Modal } from "@/components/ui/Modal";

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
}

export function GlobalSearchModal({ open, onClose }: GlobalSearchModalProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<GlobalSearchHit[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    const trimmed = query.trim();
    if (!trimmed) {
      setHits([]);
      return;
    }
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const res = await api.globalSearch(trimmed);
        setHits(res.hits);
      } catch {
        setHits([]);
      } finally {
        setLoading(false);
      }
    }, 220);
    return () => window.clearTimeout(timer);
  }, [query, open]);

  const handleSelect = (hit: GlobalSearchHit) => {
    onClose();
    const qs = hit.timestamp !== undefined && hit.timestamp !== null ? `?t=${Math.floor(hit.timestamp)}` : "";
    router.push(`/meetings/${hit.meeting_id}${qs}`);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Global Workspace Search"
      subtitle="Search across meeting titles, transcript quotes, and action items"
      maxWidthClass="max-w-2xl"
    >
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
        <input
          type="text"
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Try 'activation', 'Sprint', 'Northstar', or a speaker quote..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-brand-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
        />
      </div>

      <div className="mt-4 max-h-80 space-y-2 overflow-y-auto custom-scrollbar">
        {loading && (
          <div className="flex items-center justify-center py-8 text-sm text-slate-500">
            <Loader2 className="mr-2 h-4 w-4 animate-spin text-brand-600" />
            Searching workspace...
          </div>
        )}
        {!loading && query.trim() && hits.length === 0 && (
          <p className="py-8 text-center text-sm text-slate-500">
            No matching meetings, quotes, or action items found for &ldquo;{query}&rdquo;.
          </p>
        )}
        {!loading && !query.trim() && (
          <p className="py-6 text-center text-xs text-slate-400">
            Start typing to search across all meetings, transcripts, and action items.
          </p>
        )}
        {!loading &&
          hits.map((hit, idx) => (
            <button
              key={`${hit.hit_type}-${hit.meeting_id}-${idx}`}
              type="button"
              onClick={() => handleSelect(hit)}
              className="flex w-full items-start gap-3 rounded-xl border border-slate-100 bg-white p-3 text-left transition-colors hover:border-brand-200 hover:bg-brand-50/40 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-brand-500/40"
            >
              <div className="mt-0.5 rounded-lg bg-slate-100 p-1.5 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {hit.hit_type === "action_item" ? (
                  <CheckSquare className="h-4 w-4 text-emerald-600" />
                ) : hit.hit_type === "transcript" ? (
                  <Clock className="h-4 w-4 text-brand-600" />
                ) : (
                  <FileText className="h-4 w-4 text-slate-600" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                    {hit.meeting_title}
                  </span>
                  <span className="shrink-0 text-[11px] text-slate-400">
                    {hit.timestamp !== undefined && hit.timestamp !== null
                      ? formatTimestamp(hit.timestamp)
                      : formatMeetingDate(hit.meeting_date)}
                  </span>
                </div>
                <p className="mt-0.5 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                  {hit.snippet}
                </p>
              </div>
            </button>
          ))}
      </div>
    </Modal>
  );
}

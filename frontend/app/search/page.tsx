"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CheckSquare, Clock, FileText, Loader2 } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { SearchBar } from "@/components/ui/SearchBar";
import { EmptyState } from "@/components/ui/EmptyState";
import { api } from "@/lib/api";
import { formatMeetingDate, formatTimestamp } from "@/lib/format";
import type { GlobalSearchHit } from "@/types/meeting";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<GlobalSearchHit[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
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
    }, 250);
    return () => window.clearTimeout(timer);
  }, [query]);

  return (
    <AppShell title="Search">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Search across all meetings, transcripts, and action items
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Click any transcript match to jump straight to that timestamp in the player.
          </p>
          <SearchBar
            value={query}
            onChange={setQuery}
            placeholder="Search quotes, decisions, topics, or action items..."
            className="mt-4"
          />
        </div>

        {loading && (
          <div className="flex items-center justify-center py-12 text-sm text-slate-500">
            <Loader2 className="mr-2 h-4 w-4 animate-spin text-brand-600" />
            Searching workspace...
          </div>
        )}

        {!loading && query.trim() && hits.length === 0 && (
          <EmptyState
            title="No matches found"
            description={`No meetings, transcript lines, or action items matched "${query}".`}
          />
        )}

        {!loading && hits.length > 0 && (
          <div className="space-y-2.5">
            {hits.map((hit, idx) => {
              const href =
                hit.timestamp !== undefined && hit.timestamp !== null
                  ? `/meetings/${hit.meeting_id}?t=${Math.floor(hit.timestamp)}`
                  : `/meetings/${hit.meeting_id}`;
              return (
                <Link
                  key={`${hit.hit_type}-${hit.meeting_id}-${idx}`}
                  href={href}
                  className="flex items-start gap-3.5 rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-brand-200 hover:bg-brand-50/30 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-brand-500/40"
                >
                  <div className="mt-0.5 rounded-lg bg-slate-100 p-2 dark:bg-slate-800">
                    {hit.hit_type === "action_item" ? (
                      <CheckSquare className="h-4 w-4 text-emerald-600" />
                    ) : hit.hit_type === "transcript" ? (
                      <Clock className="h-4 w-4 text-brand-600" />
                    ) : (
                      <FileText className="h-4 w-4 text-slate-600 dark:text-slate-300" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {hit.meeting_title}
                      </span>
                      <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {hit.timestamp !== undefined && hit.timestamp !== null
                          ? `Jump to ${formatTimestamp(hit.timestamp)}`
                          : formatMeetingDate(hit.meeting_date)}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{hit.snippet}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}

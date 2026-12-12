"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CheckSquare, Clock, FileText, Loader2, Search, Sparkles } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { SearchBar } from "@/components/ui/SearchBar";
import { EmptyState } from "@/components/ui/EmptyState";
import { api } from "@/lib/api";
import { formatMeetingDate, formatTimestamp } from "@/lib/format";
import type { GlobalSearchHit } from "@/types/meeting";

const QUICK_TERMS = ["activation", "Sprint", "Northstar", "SQLite"];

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
    <AppShell title="Global Search">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="ff-glow-banner animate-fade-up p-6 sm:p-8">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#6C5CE7] dark:text-[#C4B5FD]">
            <Sparkles className="h-3.5 w-3.5" />
            Fred Finds Answers
          </div>
          <h2 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            Search across all meetings, transcripts, and action items
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-indigo-100/80">
            Click any transcript match to jump straight to that exact timestamp in the player.
          </p>
          <SearchBar
            value={query}
            onChange={setQuery}
            placeholder="Search quotes, decisions, topics, or action items..."
            className="mt-5"
          />
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-500 dark:text-indigo-200/70">Try:</span>
            {QUICK_TERMS.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => setQuery(term)}
                className="ff-surface rounded-full px-2.5 py-0.5 font-medium text-slate-700 hover:border-[#6C5CE7]/50 hover:text-[#6C5CE7] dark:text-slate-200 dark:hover:text-[#C4B5FD]"
              >
                {term}
              </button>
            ))}
          </div>
        </div>

        {loading && (
          <div className="flex items-center justify-center py-12 text-sm text-slate-600 dark:text-slate-400">
            <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#6C5CE7]" />
            Searching workspace...
          </div>
        )}

        {!loading && query.trim() && hits.length === 0 && (
          <EmptyState
            title="No matches found"
            description={`No meetings, transcript lines, or action items matched "${query}".`}
          />
        )}

        {!loading && !query.trim() && (
          <div className="ff-card p-8 text-center text-sm text-slate-600 dark:text-slate-400">
            <Search className="mx-auto mb-2 h-6 w-6 text-[#6C5CE7]" />
            Enter a keyword above or pick a quick term to search across your entire meeting library.
          </div>
        )}

        {!loading && hits.length > 0 && (
          <div className="space-y-2.5 animate-fade-up">
            {hits.map((hit, idx) => {
              const href =
                hit.timestamp !== undefined && hit.timestamp !== null
                  ? `/meetings/${hit.meeting_id}?t=${Math.floor(hit.timestamp)}`
                  : `/meetings/${hit.meeting_id}`;
              return (
                <Link
                  key={`${hit.hit_type}-${hit.meeting_id}-${idx}`}
                  href={href}
                  className="ff-card flex items-start gap-3.5 p-4"
                >
                  <div className="ff-surface mt-0.5 rounded-lg p-2">
                    {hit.hit_type === "action_item" ? (
                      <CheckSquare className="h-4 w-4 text-emerald-500" />
                    ) : hit.hit_type === "transcript" ? (
                      <Clock className="h-4 w-4 text-[#6C5CE7]" />
                    ) : (
                      <FileText className="h-4 w-4 text-slate-600 dark:text-slate-300" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-semibold text-slate-900 dark:text-slate-50">
                        {hit.meeting_title}
                      </span>
                      <span className="ff-surface shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium text-slate-700 dark:text-slate-300">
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

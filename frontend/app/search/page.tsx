"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CheckSquare, Clock, FileText, Sparkles } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { SearchBar } from "@/components/ui/SearchBar";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { api } from "@/lib/api";
import { formatMeetingDate, formatTimestamp } from "@/lib/format";
import type { AskAIResponse, GlobalSearchHit } from "@/types/meeting";
import { FredMascot } from "@/components/landing/FredMascot";

const SUGGESTED_CHIPS = ["Northstar", "activation", "Sprint", "onboarding"];
const RESULT_TABS = [
  { id: "all", label: "All" },
  { id: "transcript", label: "Transcripts" },
  { id: "action_item", label: "Action items" },
  { id: "meeting", label: "Meetings" },
];

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("all");
  const [hits, setHits] = useState<GlobalSearchHit[]>([]);
  const [askResult, setAskResult] = useState<AskAIResponse | null>(null);
  const [recentSearches, setRecentSearches] = useState<string[]>(["activation", "Northstar"]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setHits([]);
      setAskResult(null);
      return;
    }
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const res = await api.globalSearch(trimmed);
        setHits(res.hits);
        setRecentSearches((prev) =>
          [trimmed, ...prev.filter((x) => x.toLowerCase() !== trimmed.toLowerCase())].slice(0, 4)
        );
        if (res.hits.length > 0) {
          const ai = await api.askAI(res.hits[0].meeting_id, trimmed);
          setAskResult(ai);
        } else {
          setAskResult(null);
        }
      } catch {
        setHits([]);
        setAskResult(null);
      } finally {
        setLoading(false);
      }
    }, 260);
    return () => window.clearTimeout(timer);
  }, [query]);

  const filteredHits = useMemo(() => {
    if (tab === "all") return hits;
    return hits.filter((h) => h.hit_type === tab);
  }, [hits, tab]);

  return (
    <AppShell title="Search">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Centered Search Hero */}
        <div className="ff-card p-6 sm:p-8">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xl font-semibold text-[var(--ff-ink)]">
              Search across every meeting
            </h2>
            <kbd className="rounded bg-[var(--ff-section)] px-2 py-0.5 text-[11px] font-medium text-[var(--ff-muted)] ring-1 ring-[var(--ff-border)]">
              ⌘K
            </kbd>
          </div>
          <p className="mt-1 text-sm text-[var(--ff-muted)]">
            Find exact transcript quotes, decisions, and action items—and jump straight to the timestamp.
          </p>

          <SearchBar
            value={query}
            onChange={setQuery}
            placeholder="Ask Fred or search quotes, speakers, and tasks..."
            className="mt-4"
          />

          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
            <span className="text-[var(--ff-muted)]">Suggested:</span>
            {SUGGESTED_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => setQuery(chip)}
                className="ff-surface rounded-full px-2.5 py-0.5 font-medium text-[var(--ff-ink)] hover:border-[#7C5DFA]/50 hover:text-[#7C5DFA]"
              >
                {chip}
              </button>
            ))}
            {recentSearches.length > 0 && (
              <>
                <span className="ml-2 text-[var(--ff-muted)]">Recent:</span>
                {recentSearches.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setQuery(r)}
                    className="text-[var(--ff-muted)] underline decoration-dotted hover:text-[var(--ff-ink)]"
                  >
                    {r}
                  </button>
                ))}
              </>
            )}
          </div>
        </div>

        {/* Loading Skeleton */}
        {loading && (
          <div className="space-y-3">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </div>
        )}

        {/* Ask Fred AI Answer Card */}
        {!loading && askResult && query.trim() && (
          <div className="ff-card border-[#7C5DFA]/35 bg-gradient-to-br from-[#7C5DFA]/[0.07] to-transparent p-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#7C5DFA] dark:text-[#C4B5FD]">
              <Sparkles className="h-3.5 w-3.5" />
              Ask Fred · Grounded Answer
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[var(--ff-ink)]">
              {askResult.answer}
            </p>
            {askResult.citations.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {askResult.citations.slice(0, 2).map((c, idx) => (
                  <span
                    key={idx}
                    className="ff-surface rounded-lg px-2.5 py-1 text-xs text-[var(--ff-muted)]"
                  >
                    <strong className="text-[var(--ff-ink)]">{c.speaker_name}</strong> ·{" "}
                    <span className="font-mono text-[#7C5DFA] tabular-nums">
                      {formatTimestamp(c.start_time)}
                    </span>
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Result-type Tabs */}
        {!loading && query.trim() && hits.length > 0 && (
          <div className="flex items-center gap-1 border-b border-[var(--ff-border)]">
            {RESULT_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`border-b-2 px-3.5 py-2 text-xs font-semibold transition-colors ${
                  tab === t.id
                    ? "border-[#7C5DFA] text-[#7C5DFA] dark:text-[#C4B5FD]"
                    : "border-transparent text-[var(--ff-muted)] hover:text-[var(--ff-ink)]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        )}

        {!loading && query.trim() && filteredHits.length === 0 && (
          <EmptyState
            title="No matches found"
            description={`Fred couldn't find any matches for "${query}" in this filter.`}
          />
        )}

        {!loading && !query.trim() && (
          <EmptyState
            icon={<FredMascot size={52} />}
            title="Ask Fred anything"
            description="Search across all meeting transcripts, decisions, and action items—or click a suggested topic above."
          />
        )}

        {!loading && filteredHits.length > 0 && (
          <div className="space-y-2.5">
            {filteredHits.map((hit, idx) => {
              const href =
                hit.timestamp !== undefined && hit.timestamp !== null
                  ? `/meetings/${hit.meeting_id}?t=${Math.floor(hit.timestamp)}`
                  : `/meetings/${hit.meeting_id}`;
              return (
                <Link
                  key={`${hit.hit_type}-${hit.meeting_id}-${idx}`}
                  href={href}
                  className="ff-card flex items-start gap-3.5 p-4 hover:border-[#7C5DFA]/50"
                >
                  <div className="ff-surface mt-0.5 rounded-lg p-2">
                    {hit.hit_type === "action_item" ? (
                      <CheckSquare className="h-4 w-4 text-emerald-500" />
                    ) : hit.hit_type === "transcript" ? (
                      <Clock className="h-4 w-4 text-[#7C5DFA]" />
                    ) : (
                      <FileText className="h-4 w-4 text-[var(--ff-muted)]" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="truncate text-sm font-semibold text-[var(--ff-ink)]">
                        {hit.meeting_title}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="inline-flex h-3 items-end gap-[2px]" aria-hidden="true">
                          {[35, 70, 50, 90, 60].map((h, i) => (
                            <span
                              key={i}
                              className="w-[2px] rounded-full bg-[#7C5DFA]/60"
                              style={{ height: `${h}%` }}
                            />
                          ))}
                        </span>
                        <span className="rounded-full bg-[#7C5DFA]/12 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#7C5DFA] tabular-nums dark:text-[#C4B5FD]">
                          {hit.timestamp !== undefined && hit.timestamp !== null
                            ? formatTimestamp(hit.timestamp)
                            : formatMeetingDate(hit.meeting_date)}
                        </span>
                      </div>
                    </div>
                    <p className="mt-1 text-sm text-[var(--ff-muted)]">{hit.snippet}</p>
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

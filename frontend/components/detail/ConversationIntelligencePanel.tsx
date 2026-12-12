"use client";

import React from "react";
import {
  BarChart3,
  CalendarClock,
  Hash,
  HelpCircle,
  ListChecks,
  SmilePlus,
  Sparkles,
  X,
} from "lucide-react";
import { formatDuration } from "@/lib/format";
import type { MeetingIntelligence } from "@/types/meeting";

export interface ActiveIntelligenceFilter {
  label: string;
  segmentIds: number[];
}

interface ConversationIntelligencePanelProps {
  intelligence: MeetingIntelligence | null;
  activeFilter: ActiveIntelligenceFilter | null;
  onSelectFilter: (filter: ActiveIntelligenceFilter | null) => void;
}

export function ConversationIntelligencePanel({
  intelligence,
  activeFilter,
  onSelectFilter,
}: ConversationIntelligencePanelProps) {
  if (!intelligence) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
        Analytics unavailable for this meeting.
      </div>
    );
  }

  const toggleFilter = (label: string, segmentIds: number[]) => {
    if (segmentIds.length === 0) return;
    if (activeFilter?.label === label) {
      onSelectFilter(null);
    } else {
      onSelectFilter({ label, segmentIds });
    }
  };

  const smartButtons = [
    {
      label: "Questions",
      ids: intelligence.smart_filters.questions,
      icon: HelpCircle,
      tone: "text-brand-600 dark:text-brand-200",
    },
    {
      label: "Metrics & Numbers",
      ids: intelligence.smart_filters.metrics,
      icon: Hash,
      tone: "text-sky-600 dark:text-sky-400",
    },
    {
      label: "Dates & Timelines",
      ids: intelligence.smart_filters.dates,
      icon: CalendarClock,
      tone: "text-amber-600 dark:text-amber-400",
    },
    {
      label: "Action Cues",
      ids: intelligence.smart_filters.action_cues,
      icon: ListChecks,
      tone: "text-emerald-600 dark:text-emerald-400",
    },
  ];

  const { sentiment } = intelligence;
  const totalSent =
    sentiment.positive_count + sentiment.neutral_count + sentiment.negative_count;

  return (
    <div className="space-y-4">
      {activeFilter && (
        <div className="flex items-center justify-between rounded-xl border border-brand-200 bg-brand-50/70 px-3.5 py-2 text-xs font-medium text-brand-700 dark:border-brand-500/40 dark:bg-brand-500/15 dark:text-brand-200">
          <span>
            Filtering transcript: <strong>{activeFilter.label}</strong> (
            {activeFilter.segmentIds.length} segments)
          </span>
          <button
            type="button"
            onClick={() => onSelectFilter(null)}
            className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-brand-100 dark:hover:bg-brand-500/20"
          >
            <X className="h-3.5 w-3.5" />
            Clear
          </button>
        </div>
      )}

      {/* AI Smart Filters */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
          <Sparkles className="h-4 w-4 text-brand-600 dark:text-brand-200" />
          AI Smart Filters
        </h3>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Click any category to filter matching transcript lines.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {smartButtons.map((btn) => {
            const Icon = btn.icon;
            const active = activeFilter?.label === btn.label;
            return (
              <button
                key={btn.label}
                type="button"
                disabled={btn.ids.length === 0}
                onClick={() => toggleFilter(btn.label, btn.ids)}
                className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors disabled:opacity-45 ${
                  active
                    ? "border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-500/20 dark:text-brand-200"
                    : "border-slate-200 bg-slate-50/60 text-slate-700 hover:border-brand-300 hover:bg-white dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-200"
                }`}
              >
                <span className="flex items-center gap-1.5 truncate">
                  <Icon className={`h-3.5 w-3.5 shrink-0 ${btn.tone}`} />
                  <span className="truncate">{btn.label}</span>
                </span>
                <span className="ml-1.5 rounded-full bg-white px-1.5 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700">
                  {btn.ids.length}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Speaker Talk Time & WPM */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
          <BarChart3 className="h-4 w-4 text-brand-600 dark:text-brand-200" />
          Speaker Talk Time &amp; WPM
        </h3>
        <div className="mt-3 space-y-3">
          {intelligence.speakers.map((sp) => (
            <div key={sp.speaker_name} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {sp.speaker_name}
                </span>
                <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                  {sp.talk_percentage}% · {formatDuration(sp.talk_seconds)} · {sp.wpm} WPM
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-brand-600"
                  style={{ width: `${Math.min(100, sp.talk_percentage)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Sentiment Breakdown */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
          <SmilePlus className="h-4 w-4 text-brand-600 dark:text-brand-200" />
          Sentiment Breakdown
        </h3>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {[
            {
              label: "Positive",
              count: sentiment.positive_count,
              ids: sentiment.positive_segment_ids,
              cls: "border-emerald-200 bg-emerald-50/70 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300",
            },
            {
              label: "Neutral",
              count: sentiment.neutral_count,
              ids: sentiment.neutral_segment_ids,
              cls: "border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300",
            },
            {
              label: "Negative",
              count: sentiment.negative_count,
              ids: sentiment.negative_segment_ids,
              cls: "border-rose-200 bg-rose-50/70 text-rose-700 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-300",
            },
          ].map((tile) => {
            const pct = totalSent > 0 ? Math.round((tile.count / totalSent) * 100) : 0;
            const active = activeFilter?.label === `${tile.label} Sentiment`;
            return (
              <button
                key={tile.label}
                type="button"
                disabled={tile.count === 0}
                onClick={() => toggleFilter(`${tile.label} Sentiment`, tile.ids)}
                className={`rounded-xl border p-2.5 text-center transition-all disabled:opacity-45 ${tile.cls} ${
                  active ? "ring-2 ring-brand-500" : ""
                }`}
              >
                <p className="text-[11px] font-medium">{tile.label}</p>
                <p className="mt-0.5 text-base font-bold tabular-nums">{pct}%</p>
                <p className="text-[10px] opacity-80">{tile.count} lines</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Topic Tracker / Keyword Cloud */}
      {intelligence.topics.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Topic Tracker
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Repeated terms across the transcript. Click to jump to occurrences.
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {intelligence.topics.map((topic) => {
              const filterLabel = `Topic: ${topic.term}`;
              const active = activeFilter?.label === filterLabel;
              return (
                <button
                  key={topic.term}
                  type="button"
                  onClick={() => toggleFilter(filterLabel, topic.segment_ids)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? "border-brand-500 bg-brand-600 text-white"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:border-brand-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  }`}
                >
                  <span>{topic.term}</span>
                  <span className="opacity-70 tabular-nums">{topic.count}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

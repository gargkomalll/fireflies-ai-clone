"use client";

import React from "react";
import {
  Bookmark,
  CheckCircle2,
  ListChecks,
  MessageSquareText,
  Sparkles,
} from "lucide-react";
import { formatTimestamp } from "@/lib/format";
import type { MeetingSummary } from "@/types/meeting";

interface SummarySectionProps {
  summary: MeetingSummary | null;
  currentTime: number;
  onSeek: (seconds: number) => void;
}

export function SummarySection({
  summary,
  currentTime,
  onSeek,
}: SummarySectionProps) {
  if (!summary) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
        Summary is not available for this meeting yet.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Overview */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
            <Sparkles className="h-4 w-4 text-brand-600 dark:text-brand-200" />
            Meeting Overview
          </h3>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-slate-500 dark:bg-slate-800 dark:text-slate-400">
            {summary.generated_by}
          </span>
        </div>
        <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {summary.overview}
        </p>
      </div>

      {/* Key Takeaways */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
          <ListChecks className="h-4 w-4 text-brand-600 dark:text-brand-200" />
          Key Takeaways
        </h3>
        <ul className="mt-3 space-y-2">
          {summary.key_takeaways.map((point, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300"
            >
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-600" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Decisions Made */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          Decisions Made
        </h3>
        <ul className="mt-3 space-y-2">
          {summary.decisions_made.map((dec, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2.5 rounded-lg bg-emerald-50/50 px-3 py-2 text-sm text-slate-700 dark:bg-emerald-950/20 dark:text-slate-300"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>{dec}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Topics Discussed */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
          <MessageSquareText className="h-4 w-4 text-brand-600 dark:text-brand-200" />
          Topics Discussed
        </h3>
        <div className="mt-3 space-y-2.5">
          {summary.topics_discussed.map((topic, idx) => (
            <div
              key={idx}
              className="rounded-lg border border-slate-100 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40"
            >
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                {topic.topic}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {topic.summary}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Chapters / Outline */}
      {summary.chapters.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
            <Bookmark className="h-4 w-4 text-brand-600 dark:text-brand-200" />
            Chapters & Outline
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Click any chapter to jump the player and transcript.
          </p>
          <div className="mt-3 space-y-2">
            {summary.chapters.map((ch, idx) => {
              const isCurrent =
                currentTime >= ch.start_time && currentTime <= ch.end_time;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onSeek(ch.start_time)}
                  className={`w-full rounded-lg border p-3 text-left transition-colors ${
                    isCurrent
                      ? "border-brand-300 bg-brand-50/60 dark:border-brand-500/40 dark:bg-brand-500/10"
                      : "border-slate-100 bg-slate-50/50 hover:border-brand-200 hover:bg-white dark:border-slate-800 dark:bg-slate-800/40"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {idx + 1}. {ch.title}
                    </span>
                    <span className="shrink-0 rounded bg-white px-1.5 py-0.5 font-mono text-[11px] font-medium text-brand-600 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:text-brand-200 dark:ring-slate-700">
                      {formatTimestamp(ch.start_time)} – {formatTimestamp(ch.end_time)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    {ch.summary}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

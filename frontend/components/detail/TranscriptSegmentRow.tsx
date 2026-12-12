"use client";

import React from "react";
import { MessageSquarePlus } from "lucide-react";
import { formatTimestamp, getInitials } from "@/lib/format";
import type { TranscriptSegment } from "@/types/meeting";

interface TranscriptSegmentRowProps {
  segment: TranscriptSegment;
  avatarColor: string;
  isActive: boolean;
  isSearchMatch: boolean;
  isCurrentSearchMatch: boolean;
  searchQuery: string;
  onSelect: (segment: TranscriptSegment) => void;
  onCommentSegment?: (segment: TranscriptSegment) => void;
  segmentRef?: (el: HTMLDivElement | null) => void;
}

function renderHighlightedText(text: string, query: string) {
  const trimmed = query.trim();
  if (!trimmed) return text;
  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(${escaped})`, "gi");
  const parts = text.split(regex);
  return parts.map((part, idx) =>
    regex.test(part) ? (
      <mark
        key={idx}
        className="rounded bg-amber-200/80 px-0.5 text-slate-900 dark:bg-amber-500/40 dark:text-amber-100"
      >
        {part}
      </mark>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}

export function TranscriptSegmentRow({
  segment,
  avatarColor,
  isActive,
  isSearchMatch,
  isCurrentSearchMatch,
  searchQuery,
  onSelect,
  onCommentSegment,
  segmentRef,
}: TranscriptSegmentRowProps) {
  return (
    <div
      ref={segmentRef}
      onClick={() => onSelect(segment)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(segment);
        }
      }}
      className={`group relative flex cursor-pointer items-start gap-3 rounded-xl border-l-2 px-3.5 py-3 transition-colors ${
        isActive
          ? "border-l-brand-600 bg-brand-50/70 dark:border-l-brand-500 dark:bg-brand-500/10"
          : isCurrentSearchMatch
          ? "border-l-amber-500 bg-amber-50/70 dark:bg-amber-500/10"
          : isSearchMatch
          ? "border-l-amber-300 bg-amber-50/30 dark:bg-amber-500/5"
          : "border-l-transparent hover:bg-slate-50 dark:hover:bg-slate-800/50"
      }`}
    >
      <div
        className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold text-white"
        style={{ backgroundColor: avatarColor }}
      >
        {getInitials(segment.speaker_name)}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              {segment.speaker_name}
            </span>
            <span
              className={`rounded px-1.5 py-0.5 font-mono text-[11px] font-medium ${
                isActive
                  ? "bg-brand-600 text-white"
                  : "bg-slate-100 text-slate-500 group-hover:bg-brand-100 group-hover:text-brand-700 dark:bg-slate-800 dark:text-slate-400"
              }`}
            >
              {formatTimestamp(segment.start_time)}
            </span>
          </div>

          {onCommentSegment && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onCommentSegment(segment);
              }}
              title="Add note on this quote"
              className="rounded p-1 text-slate-400 opacity-0 transition-opacity hover:bg-white hover:text-brand-600 group-hover:opacity-100 dark:hover:bg-slate-800"
            >
              <MessageSquarePlus className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <p className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          {renderHighlightedText(segment.text, searchQuery)}
        </p>
      </div>
    </div>
  );
}

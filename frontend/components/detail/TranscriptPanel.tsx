"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, ChevronUp, Filter, X } from "lucide-react";
import type { Participant, TranscriptSegment } from "@/types/meeting";
import type { ActiveIntelligenceFilter } from "./ConversationIntelligencePanel";
import { SearchBar } from "@/components/ui/SearchBar";
import { TranscriptSegmentRow } from "./TranscriptSegmentRow";

interface TranscriptPanelProps {
  segments: TranscriptSegment[];
  participants: Participant[];
  activeSegmentId: number | null;
  smartFilter?: ActiveIntelligenceFilter | null;
  onClearSmartFilter?: () => void;
  onSeekToSegment: (segment: TranscriptSegment) => void;
  onCommentSegment?: (segment: TranscriptSegment) => void;
  onClipSoundbite?: (segment: TranscriptSegment) => void;
  onUpdateSegment?: (
    segmentId: number,
    payload: { speaker_name: string; text: string }
  ) => Promise<void>;
}

const FALLBACK_COLORS = ["#6366f1", "#0ea5e9", "#10b981", "#f59e0b", "#ec4899"];

function colorForSpeaker(name: string, participants: Participant[]): string {
  const found = participants.find(
    (p) => p.name.toLowerCase() === name.trim().toLowerCase()
  );
  if (found) return found.avatar_color;
  const idx =
    name.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0) %
    FALLBACK_COLORS.length;
  return FALLBACK_COLORS[idx];
}

export function TranscriptPanel({
  segments,
  participants,
  activeSegmentId,
  smartFilter,
  onClearSmartFilter,
  onSeekToSegment,
  onCommentSegment,
  onClipSoundbite,
  onUpdateSegment,
}: TranscriptPanelProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [speakerFilter, setSpeakerFilter] = useState("all");
  const [autoScroll, setAutoScroll] = useState(true);
  const [matchCursor, setMatchCursor] = useState(0);

  const rowRefs = useRef<Map<number, HTMLDivElement>>(new Map());

  const speakers = useMemo(() => {
    const unique = Array.from(new Set(segments.map((s) => s.speaker_name)));
    return unique;
  }, [segments]);

  const filteredSegments = useMemo(() => {
    let list = segments;
    if (speakerFilter !== "all") {
      list = list.filter((s) => s.speaker_name === speakerFilter);
    }
    if (smartFilter) {
      const idSet = new Set(smartFilter.segmentIds);
      list = list.filter((s) => idSet.has(s.id));
    }
    return list;
  }, [segments, speakerFilter, smartFilter]);

  const matchedIds = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return filteredSegments
      .filter((s) => s.text.toLowerCase().includes(q) || s.speaker_name.toLowerCase().includes(q))
      .map((s) => s.id);
  }, [filteredSegments, searchQuery]);

  useEffect(() => {
    setMatchCursor(0);
  }, [searchQuery, speakerFilter]);

  // Auto-scroll active segment into view when playback or seek updates activeSegmentId
  useEffect(() => {
    if (!autoScroll || activeSegmentId === null) return;
    const el = rowRefs.current.get(activeSegmentId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [activeSegmentId, autoScroll]);

  const jumpToMatch = (nextIdx: number) => {
    if (matchedIds.length === 0) return;
    const wrapped = (nextIdx + matchedIds.length) % matchedIds.length;
    setMatchCursor(wrapped);
    const targetId = matchedIds[wrapped];
    const seg = filteredSegments.find((s) => s.id === targetId);
    const el = rowRefs.current.get(targetId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    if (seg) {
      onSeekToSegment(seg);
    }
  };

  const currentMatchId = matchedIds.length > 0 ? matchedIds[matchCursor] : null;

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="border-b border-slate-100 p-3.5 dark:border-slate-800">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search inside transcript..."
            className="flex-1"
            onKeyDown={(e) => {
              if (e.key === "Enter" && matchedIds.length > 0) {
                e.preventDefault();
                jumpToMatch(e.shiftKey ? matchCursor - 1 : matchCursor + 1);
              }
            }}
          />

          {searchQuery.trim() && (
            <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
              <span className="font-medium tabular-nums">
                {matchedIds.length === 0
                  ? "0 of 0"
                  : `${matchCursor + 1} of ${matchedIds.length}`}
              </span>
              <button
                type="button"
                disabled={matchedIds.length === 0}
                onClick={() => jumpToMatch(matchCursor - 1)}
                aria-label="Previous match"
                className="rounded p-0.5 hover:bg-slate-200 disabled:opacity-40 dark:hover:bg-slate-700"
              >
                <ChevronUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={matchedIds.length === 0}
                onClick={() => jumpToMatch(matchCursor + 1)}
                aria-label="Next match"
                className="rounded p-0.5 hover:bg-slate-200 disabled:opacity-40 dark:hover:bg-slate-700"
              >
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Filter className="h-3.5 w-3.5 text-slate-400" />
            <select
              aria-label="Filter transcript by speaker"
              value={speakerFilter}
              onChange={(e) => setSpeakerFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="all">All Speakers ({speakers.length})</option>
              {speakers.map((sp) => (
                <option key={sp} value={sp}>
                  {sp}
                </option>
              ))}
            </select>
            <span className="text-xs text-slate-400">
              {filteredSegments.length} segments
            </span>
          </div>

          <button
            type="button"
            onClick={() => setAutoScroll((v) => !v)}
            className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
              autoScroll
                ? "bg-brand-50 text-brand-700 dark:bg-brand-500/20 dark:text-brand-200"
                : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
            }`}
          >
            Auto-scroll: {autoScroll ? "On" : "Off"}
          </button>
        </div>

        {smartFilter && (
          <div className="mt-2.5 flex items-center justify-between rounded-lg border border-brand-200 bg-brand-50/70 px-3 py-1.5 text-xs font-medium text-brand-700 dark:border-brand-500/40 dark:bg-brand-500/15 dark:text-brand-200">
            <span>
              Smart Filter: <strong>{smartFilter.label}</strong> ({filteredSegments.length} lines)
            </span>
            {onClearSmartFilter && (
              <button
                type="button"
                onClick={onClearSmartFilter}
                className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-brand-100 dark:hover:bg-brand-500/25"
              >
                <X className="h-3 w-3" />
                Clear
              </button>
            )}
          </div>
        )}
      </div>

      <div className="custom-scrollbar max-h-[560px] min-h-0 flex-1 space-y-1 overflow-y-auto p-3">
        {filteredSegments.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-500">
            No transcript segments match this filter.
          </p>
        ) : (
          filteredSegments.map((seg) => (
            <TranscriptSegmentRow
              key={seg.id}
              segment={seg}
              avatarColor={colorForSpeaker(seg.speaker_name, participants)}
              isActive={seg.id === activeSegmentId}
              isSearchMatch={matchedIds.includes(seg.id)}
              isCurrentSearchMatch={seg.id === currentMatchId}
              searchQuery={searchQuery}
              onSelect={onSeekToSegment}
              onCommentSegment={onCommentSegment}
              onClipSoundbite={onClipSoundbite}
              onUpdateSegment={onUpdateSegment}
              segmentRef={(el) => {
                if (el) rowRefs.current.set(seg.id, el);
                else rowRefs.current.delete(seg.id);
              }}
            />
          ))
        )}
      </div>
    </div>
  );
}

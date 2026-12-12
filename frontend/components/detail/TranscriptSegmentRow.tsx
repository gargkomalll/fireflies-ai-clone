"use client";

import React, { useState } from "react";
import { Check, MessageSquarePlus, Pencil, Scissors, X } from "lucide-react";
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
  onClipSoundbite?: (segment: TranscriptSegment) => void;
  onUpdateSegment?: (
    segmentId: number,
    payload: { speaker_name: string; text: string }
  ) => Promise<void>;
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
  onClipSoundbite,
  onUpdateSegment,
  segmentRef,
}: TranscriptSegmentRowProps) {
  const [editing, setEditing] = useState(false);
  const [speakerDraft, setSpeakerDraft] = useState(segment.speaker_name);
  const [textDraft, setTextDraft] = useState(segment.text);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!onUpdateSegment || !speakerDraft.trim() || !textDraft.trim()) return;
    setSaving(true);
    try {
      await onUpdateSegment(segment.id, {
        speaker_name: speakerDraft.trim(),
        text: textDraft.trim(),
      });
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      ref={segmentRef}
      onClick={() => !editing && onSelect(segment)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (!editing && (e.key === "Enter" || e.key === " ")) {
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
        {editing ? (
          <form onSubmit={handleSave} onClick={(e) => e.stopPropagation()} className="space-y-2">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={speakerDraft}
                onChange={(e) => setSpeakerDraft(e.target.value)}
                aria-label="Speaker name"
                className="w-44 rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-500 dark:bg-slate-800">
                {formatTimestamp(segment.start_time)}
              </span>
            </div>
            <textarea
              rows={2}
              value={textDraft}
              onChange={(e) => setTextDraft(e.target.value)}
              aria-label="Transcript text"
              className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-800 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
            <div className="flex justify-end gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setSpeakerDraft(segment.speaker_name);
                  setTextDraft(segment.text);
                  setEditing(false);
                }}
                className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-slate-500 hover:bg-slate-100"
              >
                <X className="h-3 w-3" />
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1 rounded bg-brand-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-brand-700 disabled:opacity-50"
              >
                <Check className="h-3 w-3" />
                Save
              </button>
            </div>
          </form>
        ) : (
          <>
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

              <div className="flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                {onUpdateSegment && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSpeakerDraft(segment.speaker_name);
                      setTextDraft(segment.text);
                      setEditing(true);
                    }}
                    title="Edit line or speaker"
                    className="rounded p-1 text-slate-400 hover:bg-white hover:text-brand-600 dark:hover:bg-slate-800"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                )}
                {onClipSoundbite && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onClipSoundbite(segment);
                    }}
                    title="Clip soundbite"
                    className="rounded p-1 text-slate-400 hover:bg-white hover:text-brand-600 dark:hover:bg-slate-800"
                  >
                    <Scissors className="h-3.5 w-3.5" />
                  </button>
                )}
                {onCommentSegment && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onCommentSegment(segment);
                    }}
                    title="Add note on this quote"
                    className="rounded p-1 text-slate-400 hover:bg-white hover:text-brand-600 dark:hover:bg-slate-800"
                  >
                    <MessageSquarePlus className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            <p className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {renderHighlightedText(segment.text, searchQuery)}
            </p>
          </>
        )}
      </div>
    </div>
  );
}

"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Copy,
  Download,
  ExternalLink,
  MoreHorizontal,
  Pencil,
  Play,
  Trash2,
} from "lucide-react";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/useToast";
import {
  formatDuration,
  formatMeetingDateTime,
  formatSourceLabel,
} from "@/lib/format";
import type { MeetingListItem } from "@/types/meeting";
import { PlatformIcon } from "@/components/ui/PlatformIcon";
import { AvatarStack } from "@/components/ui/AvatarStack";
import { ProgressRing } from "@/components/ui/ProgressRing";

interface MeetingRowProps {
  meeting: MeetingListItem;
  onEdit: (meeting: MeetingListItem) => void;
  onDelete: (meeting: MeetingListItem) => void;
}

export function MeetingRow({ meeting, onEdit, onDelete }: MeetingRowProps) {
  const { showToast } = useToast();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const close = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    window.addEventListener("mousedown", close);
    return () => window.removeEventListener("mousedown", close);
  }, [menuOpen]);

  const handleCopySummary = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const text = `${meeting.title}\n${meeting.description || ""}`.trim();
    try {
      await navigator.clipboard.writeText(text);
      showToast({ type: "success", title: "Meeting summary copied" });
    } catch {
      showToast({ type: "info", title: "Copied summary text" });
    }
  };

  return (
    <div className="group relative flex flex-col gap-3 border-b border-[var(--ff-border)] px-4 py-3.5 transition-colors duration-150 last:border-b-0 hover:bg-[var(--ff-section)]/60 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <Link
        href={`/meetings/${meeting.id}`}
        className="flex min-w-0 flex-1 items-start gap-3 focus:outline-none"
      >
        <div className="mt-0.5 shrink-0" title={formatSourceLabel(meeting.source_type)}>
          <PlatformIcon platform={meeting.source_type} className="h-5 w-5" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-sm font-semibold text-[var(--ff-ink)] group-hover:text-[#7C5DFA]">
              {meeting.title}
            </h3>
            {meeting.tags.slice(0, 2).map((tag) => (
              <span
                key={tag.id}
                className="rounded-full px-2 py-0.5 text-[11px] font-medium"
                style={{
                  backgroundColor: `${tag.color}18`,
                  color: tag.color,
                }}
              >
                {tag.name}
              </span>
            ))}
          </div>

          {meeting.description && (
            <p className="mt-0.5 line-clamp-1 text-xs text-[var(--ff-muted)]">
              {meeting.description}
            </p>
          )}

          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--ff-muted)] tabular-nums">
            <span>{formatMeetingDateTime(meeting.meeting_date)}</span>
            <span>·</span>
            <span>{formatDuration(meeting.duration_seconds)}</span>
            <span>·</span>
            {/* Tiny waveform / sentiment strip */}
            <span className="inline-flex h-3 items-end gap-[2px]" aria-hidden="true">
              {[40, 80, 55, 95, 65, 50, 85].map((h, i) => (
                <span
                  key={i}
                  className="w-[2px] rounded-full bg-[#7C5DFA]/55"
                  style={{ height: `${h}%` }}
                />
              ))}
            </span>
          </div>
        </div>
      </Link>

      <div className="flex items-center justify-between gap-3 sm:justify-end">
        {/* Hover Quick-Actions Bar */}
        <div className="hidden items-center gap-1 opacity-0 transition-opacity duration-150 group-hover:opacity-100 md:flex">
          <Link
            href={`/meetings/${meeting.id}`}
            title="Play recording & transcript"
            className="rounded-md p-1.5 text-[var(--ff-muted)] hover:bg-[var(--ff-raised)] hover:text-[#7C5DFA]"
          >
            <Play className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={handleCopySummary}
            title="Copy summary"
            className="rounded-md p-1.5 text-[var(--ff-muted)] hover:bg-[var(--ff-raised)] hover:text-[#7C5DFA]"
          >
            <Copy className="h-3.5 w-3.5" />
          </button>
        </div>

        <AvatarStack items={meeting.participants} max={3} />

        <ProgressRing
          completed={meeting.completed_action_items_count}
          total={meeting.action_items_count}
        />

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen((prev) => !prev);
            }}
            aria-label={`Actions for ${meeting.title}`}
            className="rounded-lg p-1.5 text-[var(--ff-muted)] hover:bg-[var(--ff-raised)] hover:text-[var(--ff-ink)]"
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>

          {menuOpen && (
            <div className="ff-card absolute right-0 z-20 mt-1 w-44 py-1 shadow-xl">
              <Link
                href={`/meetings/${meeting.id}`}
                className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-[var(--ff-ink)] hover:bg-[var(--ff-section)]"
              >
                <ExternalLink className="h-3.5 w-3.5 text-[var(--ff-muted)]" />
                Open Meeting
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onEdit(meeting);
                }}
                className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-medium text-[var(--ff-ink)] hover:bg-[var(--ff-section)]"
              >
                <Pencil className="h-3.5 w-3.5 text-[var(--ff-muted)]" />
                Edit Metadata
              </button>
              <a
                href={api.getExportUrl(meeting.id, "md")}
                className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-[var(--ff-ink)] hover:bg-[var(--ff-section)]"
                onClick={() => setMenuOpen(false)}
              >
                <Download className="h-3.5 w-3.5 text-[var(--ff-muted)]" />
                Export Markdown
              </a>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onDelete(meeting);
                }}
                className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-medium text-rose-500 hover:bg-rose-500/10"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete Meeting
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

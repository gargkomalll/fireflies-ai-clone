"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  CheckSquare,
  Clock,
  Download,
  ExternalLink,
  MoreHorizontal,
  Pencil,
  Trash2,
  Video,
} from "lucide-react";
import { api } from "@/lib/api";
import {
  formatDuration,
  formatMeetingDateTime,
  formatSourceLabel,
  getInitials,
} from "@/lib/format";
import type { MeetingListItem } from "@/types/meeting";

interface MeetingRowProps {
  meeting: MeetingListItem;
  onEdit: (meeting: MeetingListItem) => void;
  onDelete: (meeting: MeetingListItem) => void;
}

export function MeetingRow({ meeting, onEdit, onDelete }: MeetingRowProps) {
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

  const visibleParticipants = meeting.participants.slice(0, 4);
  const extraCount = Math.max(0, meeting.participants.length - 4);

  return (
    <div className="group relative flex flex-col gap-3 border-b border-slate-100 px-4 py-3.5 transition-colors last:border-b-0 hover:bg-slate-50/80 dark:border-slate-800 dark:hover:bg-slate-800/40 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <Link
        href={`/meetings/${meeting.id}`}
        className="min-w-0 flex-1 focus:outline-none"
      >
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="truncate text-sm font-semibold text-slate-900 group-hover:text-brand-600 dark:text-slate-100 dark:group-hover:text-brand-200">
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

        <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            {formatMeetingDateTime(meeting.meeting_date)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            {formatDuration(meeting.duration_seconds)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Video className="h-3.5 w-3.5 text-slate-400" />
            {formatSourceLabel(meeting.source_type)}
          </span>
        </div>
      </Link>

      <div className="flex items-center justify-between gap-4 sm:justify-end">
        <div className="flex items-center gap-3">
          <div className="flex -space-x-2" title={meeting.participants.map((p) => p.name).join(", ")}>
            {visibleParticipants.map((p) => (
              <div
                key={p.id}
                className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white text-[10px] font-semibold text-white dark:border-slate-900"
                style={{ backgroundColor: p.avatar_color }}
              >
                {getInitials(p.name)}
              </div>
            ))}
            {extraCount > 0 && (
              <div className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-slate-100 text-[10px] font-semibold text-slate-600 dark:border-slate-900 dark:bg-slate-800 dark:text-slate-300">
                +{extraCount}
              </div>
            )}
          </div>

          <span
            className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            title="Completed / Total Action Items"
          >
            <CheckSquare className="h-3.5 w-3.5 text-brand-600 dark:text-brand-200" />
            {meeting.completed_action_items_count}/{meeting.action_items_count}
          </span>
        </div>

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen((prev) => !prev);
            }}
            aria-label={`Actions for ${meeting.title}`}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-slate-200"
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 z-20 mt-1 w-44 rounded-xl border border-slate-200 bg-white py-1 shadow-lg dark:border-slate-700 dark:bg-slate-900">
              <Link
                href={`/meetings/${meeting.id}`}
                className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                Open Detail
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onEdit(meeting);
                }}
                className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Pencil className="h-3.5 w-3.5 text-slate-400" />
                Edit Metadata
              </button>
              <a
                href={api.getExportUrl(meeting.id, "md")}
                className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                onClick={() => setMenuOpen(false)}
              >
                <Download className="h-3.5 w-3.5 text-slate-400" />
                Export Markdown
              </a>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onDelete(meeting);
                }}
                className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/30"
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

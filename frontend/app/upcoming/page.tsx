"use client";

import React, { useState } from "react";
import { Bot, Calendar, Clock, Sparkles, Video } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { AddToLiveMeetingModal } from "@/components/meetings/AddToLiveMeetingModal";

const UPCOMING_PREVIEW = [
  {
    id: 1,
    title: "Weekly Design & Product Alignment",
    time: "Tomorrow · 10:00 AM – 10:45 AM",
    platform: "Google Meet",
    attendees: 5,
    autoJoin: true,
  },
  {
    id: 2,
    title: "Enterprise Pilot Check-in (Meridian Health)",
    time: "Thu · 2:00 PM – 2:30 PM",
    platform: "Zoom",
    attendees: 4,
    autoJoin: true,
  },
  {
    id: 3,
    title: "Engineering Incident Postmortem",
    time: "Fri · 11:30 AM – 12:15 PM",
    platform: "MS Teams",
    attendees: 6,
    autoJoin: false,
  },
];

export default function UpcomingPage() {
  const [autoJoinMap, setAutoJoinMap] = useState<Record<number, boolean>>({
    1: true,
    2: true,
    3: false,
  });
  const [liveModalOpen, setLiveModalOpen] = useState(false);

  return (
    <AppShell title="Upcoming Meetings">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="ff-glow-banner animate-fade-up flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#6C5CE7]/15 px-2.5 py-0.5 text-xs font-semibold text-[#6C5CE7] dark:text-[#A78BFA]">
              <Sparkles className="h-3.5 w-3.5" />
              Live Bot &amp; Calendar Sync · Coming Soon
            </span>
            <h2 className="mt-2 text-xl font-bold text-slate-900 dark:text-slate-50">
              Upcoming Calendar Meetings
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Preview how Fred Notetaker auto-joins scheduled Zoom, Google Meet, and Teams calls.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setLiveModalOpen(true)}
            className="ff-btn-primary inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold"
          >
            <Bot className="h-4 w-4" />
            Add to Live Meeting
          </button>
        </div>

        <div className="space-y-3 animate-fade-up">
          {UPCOMING_PREVIEW.map((item) => {
            const enabled = autoJoinMap[item.id] ?? item.autoJoin;
            return (
              <div
                key={item.id}
                className="ff-card flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                      {item.title}
                    </h3>
                    <span className="ff-surface rounded-full px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                      Preview
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-[#6C5CE7]" />
                      {item.time}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Video className="h-3.5 w-3.5" />
                      {item.platform}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {item.attendees} invitees
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setAutoJoinMap((prev) => ({ ...prev, [item.id]: !enabled }))
                  }
                  className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    enabled
                      ? "border-[#6C5CE7]/50 bg-[#6C5CE7]/15 text-[#6C5CE7] dark:text-[#C4B5FD]"
                      : "ff-surface text-slate-600 dark:text-slate-400"
                  }`}
                >
                  <Bot className="h-3.5 w-3.5" />
                  Auto-join: {enabled ? "On" : "Off"}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <AddToLiveMeetingModal
        open={liveModalOpen}
        onClose={() => setLiveModalOpen(false)}
      />
    </AppShell>
  );
}

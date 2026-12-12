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
        <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-200">
              <Sparkles className="h-3.5 w-3.5" />
              Live Bot &amp; Calendar Sync · Coming Soon
            </span>
            <h2 className="mt-2 text-xl font-bold text-slate-900 dark:text-slate-100">
              Upcoming Calendar Meetings
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Preview how Fred Notetaker auto-joins scheduled Zoom, Google Meet, and Teams calls.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setLiveModalOpen(true)}
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-brand-700"
          >
            <Bot className="h-4 w-4" />
            Add to Live Meeting
          </button>
        </div>

        <div className="space-y-3">
          {UPCOMING_PREVIEW.map((item) => {
            const enabled = autoJoinMap[item.id] ?? item.autoJoin;
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {item.title}
                    </h3>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      Preview
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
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
                      ? "border-brand-300 bg-brand-50 text-brand-700 dark:border-brand-500/40 dark:bg-brand-500/15 dark:text-brand-200"
                      : "border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"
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

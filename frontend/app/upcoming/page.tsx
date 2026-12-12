"use client";

import React, { useState } from "react";
import { Bot, Calendar, CheckCircle2, Clock, Link2, Sparkles, Video } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useToast } from "@/hooks/useToast";

const INITIAL_QUEUE = [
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
  const { showToast } = useToast();
  const [queue, setQueue] = useState(INITIAL_QUEUE);
  const [meetingUrl, setMeetingUrl] = useState("");
  const [botName, setBotName] = useState("Fred Notetaker");

  const handleScheduleBot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!meetingUrl.trim()) {
      showToast({ type: "error", title: "Paste a Zoom, Google Meet, or Teams link" });
      return;
    }
    const lower = meetingUrl.toLowerCase();
    const platform = lower.includes("zoom")
      ? "Zoom"
      : lower.includes("meet.google")
      ? "Google Meet"
      : "MS Teams";

    setQueue((prev) => [
      {
        id: Date.now(),
        title: `${botName.trim() || "Fred Notetaker"} · Live Session`,
        time: "Scheduled · Instant Preview",
        platform,
        attendees: 3,
        autoJoin: true,
      },
      ...prev,
    ]);
    setMeetingUrl("");
    showToast({
      type: "info",
      title: "Fred Bot Scheduled (Preview)",
      description: `Added ${platform} preview to your upcoming queue.`,
    });
  };

  return (
    <AppShell title="Upcoming">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Clean SaaS Header Card */}
        <div className="ff-hero-banner animate-fade-up flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BDB4FE] bg-[#F9FAFB] px-2.5 py-0.5 text-xs font-medium text-[#344054] dark:border-white/15 dark:bg-[#1D2939] dark:text-[#BDB4FE]">
              <Sparkles className="h-3.5 w-3.5 text-[#7A5AF8]" />
              Live Bot &amp; Calendar Sync · Coming Soon
            </span>
            <h2 className="mt-2 text-2xl font-bold text-[#101828] dark:text-white">
              Upcoming Calendar &amp; Fred Bot
            </h2>
            <p className="mt-1 text-sm text-[#475467] dark:text-slate-300">
              Schedule Fred Notetaker to auto-join Zoom, Google Meet, and Microsoft Teams calls.
            </p>
          </div>
        </div>

        {/* Interactive Schedule Fred Bot Card */}
        <form onSubmit={handleScheduleBot} className="ff-card animate-fade-up p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-50">
            <Bot className="h-4 w-4 text-[#6C5CE7]" />
            Schedule Fred Bot
          </div>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-12">
            <div className="relative sm:col-span-6">
              <Link2 className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="url"
                value={meetingUrl}
                onChange={(e) => setMeetingUrl(e.target.value)}
                placeholder="Paste Zoom, Google Meet, or MS Teams URL..."
                className="ff-surface w-full rounded-lg py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#6C5CE7] focus:outline-none dark:text-slate-100"
              />
            </div>
            <div className="sm:col-span-3">
              <input
                type="text"
                value={botName}
                onChange={(e) => setBotName(e.target.value)}
                placeholder="Bot name"
                className="ff-surface w-full rounded-lg px-3 py-2 text-sm text-slate-900 focus:border-[#6C5CE7] focus:outline-none dark:text-slate-100"
              />
            </div>
            <div className="sm:col-span-3">
              <button
                type="submit"
                className="ff-btn-primary flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold"
              >
                <CheckCircle2 className="h-4 w-4" />
                Add Fred Bot
              </button>
            </div>
          </div>
        </form>

        {/* Calendar Queue */}
        <div className="space-y-3 animate-fade-up">
          {queue.map((item) => (
            <div
              key={item.id}
              className="ff-card flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                  {item.title}
                </h3>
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
                  setQueue((prev) =>
                    prev.map((q) => (q.id === item.id ? { ...q, autoJoin: !q.autoJoin } : q))
                  )
                }
                className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  item.autoJoin
                    ? "border-[#BDB4FE] bg-[#F9FAFB] text-[#7A5AF8] dark:border-[#7A5AF8]/50 dark:bg-[#7A5AF8]/15 dark:text-[#BDB4FE]"
                    : "ff-surface text-[#475467] dark:text-slate-400"
                }`}
              >
                <Bot className="h-3.5 w-3.5" />
                Auto-join: {item.autoJoin ? "On" : "Off"}
              </button>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}

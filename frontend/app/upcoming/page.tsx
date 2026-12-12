"use client";

import React, { useMemo, useState } from "react";
import { Bot, ExternalLink, Link2 } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/ui/PageHeader";
import { PlatformIcon } from "@/components/ui/PlatformIcon";
import { AvatarStack } from "@/components/ui/AvatarStack";
import { Toggle } from "@/components/ui/Toggle";
import { EmptyState } from "@/components/ui/EmptyState";
import { useToast } from "@/hooks/useToast";

interface UpcomingEvent {
  id: number;
  dayGroup: string;
  timeRange: string;
  countdown?: string;
  title: string;
  platform: string;
  joinUrl: string;
  invitees: { name: string; avatar_color: string }[];
  autoJoin: boolean;
}

const WEEK_DAYS = [
  { label: "Mon", date: "14", count: 2, active: true },
  { label: "Tue", date: "15", count: 1 },
  { label: "Wed", date: "16", count: 0 },
  { label: "Thu", date: "17", count: 1 },
  { label: "Fri", date: "18", count: 1 },
];

const INITIAL_EVENTS: UpcomingEvent[] = [
  {
    id: 1,
    dayGroup: "Tomorrow · Mon, Dec 14",
    timeRange: "10:00 – 10:45 AM",
    countdown: "In 14 hrs",
    title: "Weekly Design & Product Alignment",
    platform: "google_meet",
    joinUrl: "https://meet.google.com/abc-defg-hij",
    invitees: [
      { name: "Komal Garg", avatar_color: "#7C5DFA" },
      { name: "Priya Nair", avatar_color: "#EC4899" },
      { name: "Aarav Mehta", avatar_color: "#0EA5E9" },
      { name: "Marcus Vance", avatar_color: "#10B981" },
    ],
    autoJoin: true,
  },
  {
    id: 2,
    dayGroup: "Tomorrow · Mon, Dec 14",
    timeRange: "02:00 – 02:30 PM",
    title: "Q4 Pipeline & Forecast Sync",
    platform: "zoom",
    joinUrl: "https://zoom.us/j/981234567",
    invitees: [
      { name: "Elena Rostova", avatar_color: "#F59E0B" },
      { name: "Liam O'Connor", avatar_color: "#EF4444" },
    ],
    autoJoin: true,
  },
  {
    id: 3,
    dayGroup: "Thursday · Dec 17",
    timeRange: "02:00 – 02:30 PM",
    title: "Enterprise Pilot Check-in (Meridian Health)",
    platform: "zoom",
    joinUrl: "https://zoom.us/j/982233445",
    invitees: [
      { name: "Sofia Alvarez", avatar_color: "#14B8A6" },
      { name: "Daniel Kim", avatar_color: "#8B5CF6" },
      { name: "Komal Garg", avatar_color: "#7C5DFA" },
    ],
    autoJoin: true,
  },
  {
    id: 4,
    dayGroup: "Friday · Dec 18",
    timeRange: "11:30 AM – 12:15 PM",
    title: "Engineering Incident Postmortem",
    platform: "teams",
    joinUrl: "https://teams.microsoft.com/l/meetup-join/demo",
    invitees: [
      { name: "Aarav Mehta", avatar_color: "#0EA5E9" },
      { name: "Marcus Vance", avatar_color: "#10B981" },
      { name: "Daniel Kim", avatar_color: "#8B5CF6" },
      { name: "Komal Garg", avatar_color: "#7C5DFA" },
      { name: "Priya Nair", avatar_color: "#EC4899" },
    ],
    autoJoin: false,
  },
];

function detectPlatform(url: string): string {
  const lower = url.toLowerCase();
  if (lower.includes("zoom")) return "zoom";
  if (lower.includes("meet.google")) return "google_meet";
  if (lower.includes("teams")) return "teams";
  return "zoom";
}

export default function UpcomingPage() {
  const { showToast } = useToast();
  const [events, setEvents] = useState<UpcomingEvent[]>(INITIAL_EVENTS);
  const [meetingUrl, setMeetingUrl] = useState("");
  const [selectedDay, setSelectedDay] = useState<string>("all");

  const detectedPlatform = useMemo(
    () => (meetingUrl.trim() ? detectPlatform(meetingUrl) : "zoom"),
    [meetingUrl]
  );

  const handleSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!meetingUrl.trim()) {
      showToast({ type: "error", title: "Paste a meeting link first" });
      return;
    }
    const platform = detectPlatform(meetingUrl);
    setEvents((prev) => [
      {
        id: Date.now(),
        dayGroup: "Today · Instant Queue",
        timeRange: "Starting soon",
        countdown: "Queued",
        title: "Ad-hoc Live Meeting",
        platform,
        joinUrl: meetingUrl.trim(),
        invitees: [{ name: "Komal Garg", avatar_color: "#7C5DFA" }],
        autoJoin: true,
      },
      ...prev,
    ]);
    setMeetingUrl("");
    showToast({
      type: "info",
      title: "Fred scheduled for this call",
      description: "Live bot auto-join is currently in preview.",
    });
  };

  const filteredEvents = useMemo(() => {
    if (selectedDay === "all") return events;
    if (selectedDay === "Wed") return [];
    if (selectedDay === "Mon") return events.filter((e) => e.dayGroup.includes("Mon") || e.dayGroup.includes("Today"));
    if (selectedDay === "Thu") return events.filter((e) => e.dayGroup.includes("Thursday"));
    if (selectedDay === "Fri") return events.filter((e) => e.dayGroup.includes("Friday"));
    return events;
  }, [events, selectedDay]);

  const groups = useMemo(() => {
    const map = new Map<string, UpcomingEvent[]>();
    for (const ev of filteredEvents) {
      const list = map.get(ev.dayGroup) || [];
      list.push(ev);
      map.set(ev.dayGroup, list);
    }
    return Array.from(map.entries());
  }, [filteredEvents]);

  return (
    <AppShell title="Upcoming">
      <div className="mx-auto max-w-4xl space-y-6">
        <PageHeader
          title="Upcoming"
          subtitle="Manage calendar auto-join rules and send Fred to ad-hoc calls."
        />

        {/* Mini Week-Strip Calendar */}
        <div className="grid grid-cols-6 gap-2">
          <button
            type="button"
            onClick={() => setSelectedDay("all")}
            className={`ff-card px-3 py-2 text-center text-xs font-medium ${
              selectedDay === "all"
                ? "border-[#7C5DFA] bg-[#7C5DFA]/10 text-[#7C5DFA] dark:text-[#C4B5FD]"
                : "text-[var(--ff-muted)]"
            }`}
          >
            All week
          </button>
          {WEEK_DAYS.map((d) => (
            <button
              key={d.label}
              type="button"
              onClick={() => setSelectedDay(d.label)}
              className={`ff-card px-2 py-2 text-center transition-colors ${
                selectedDay === d.label
                  ? "border-[#7C5DFA] bg-[#7C5DFA]/10"
                  : ""
              }`}
            >
              <span className="block text-[10px] uppercase text-[var(--ff-muted)]">
                {d.label}
              </span>
              <span className="block text-sm font-semibold text-[var(--ff-ink)] tabular-nums">
                {d.date}
              </span>
            </button>
          ))}
        </div>

        {/* Compact Inline Link Input */}
        <form onSubmit={handleSchedule} className="ff-section flex flex-col gap-2 p-2.5 sm:flex-row sm:items-center">
          <div className="flex flex-1 items-center gap-2.5 px-2">
            <PlatformIcon platform={detectedPlatform} className="h-5 w-5 shrink-0" />
            <input
              type="url"
              value={meetingUrl}
              onChange={(e) => setMeetingUrl(e.target.value)}
              placeholder="Paste a meeting link to send Fred (Zoom, Meet, Teams)..."
              className="w-full bg-transparent text-sm text-[var(--ff-ink)] placeholder:text-[var(--ff-muted)] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="ff-btn-primary inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold"
          >
            <Bot className="h-3.5 w-3.5" />
            Send Fred
          </button>
        </form>

        {groups.length === 0 ? (
          <EmptyState
            title="No meetings coming up"
            description="Your calendar looks clear for this day. Paste any meeting link above to send Fred."
          />
        ) : (
          <div className="space-y-6">
            {groups.map(([day, dayEvents]) => (
              <section key={day} className="space-y-2.5">
                <h3 className="ff-label-caps px-1">{day}</h3>
                <div className="ff-card divide-y divide-[var(--ff-border)] overflow-hidden">
                  {dayEvents.map((ev) => (
                    <div
                      key={ev.id}
                      className="flex flex-col justify-between gap-3 px-4 py-3.5 sm:flex-row sm:items-center"
                    >
                      <div className="flex items-start gap-3">
                        <PlatformIcon platform={ev.platform} className="mt-0.5 h-5 w-5 shrink-0" />
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-[var(--ff-ink)]">
                              {ev.title}
                            </span>
                            {ev.countdown && (
                              <span className="rounded-full bg-[#7C5DFA]/12 px-2 py-0.5 text-[11px] font-medium text-[#7C5DFA] dark:text-[#C4B5FD]">
                                {ev.countdown}
                              </span>
                            )}
                          </div>
                          <div className="mt-1 flex items-center gap-3 text-xs text-[var(--ff-muted)] tabular-nums">
                            <span>{ev.timeRange}</span>
                            <a
                              href={ev.joinUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 font-medium text-[#7C5DFA] hover:underline"
                            >
                              <Link2 className="h-3 w-3" />
                              Join now
                              <ExternalLink className="h-2.5 w-2.5" />
                            </a>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-4 sm:justify-end">
                        <AvatarStack items={ev.invitees} max={3} />
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-[var(--ff-muted)]">
                            {ev.autoJoin ? "Fred will join" : "Fred won't join"}
                          </span>
                          <Toggle
                            checked={ev.autoJoin}
                            label={`Toggle Fred auto-join for ${ev.title}`}
                            onChange={(next) =>
                              setEvents((prev) =>
                                prev.map((item) =>
                                  item.id === ev.id ? { ...item, autoJoin: next } : item
                                )
                              )
                            }
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}

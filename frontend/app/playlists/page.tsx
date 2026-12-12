"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, FolderKanban, Pause, Play, Sparkles, User } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";

const PLAYLISTS = [
  {
    id: 1,
    title: "Q4 Customer Feature Requests",
    speaker: "Sofia Alvarez",
    timestamp: "04:12 – 05:08",
    clips: 8,
    duration: "6m 40s",
    desc: "Top pain points and workflow wins clipped from onboarding calls.",
    sampleQuote:
      "Our customer success team has three enterprise champions willing to co-host a live workflow webinar in November, and teams love tagging meetings by client name.",
  },
  {
    id: 2,
    title: "Architecture & Latency Decisions",
    speaker: "Aarav Mehta",
    timestamp: "01:45 – 02:30",
    clips: 5,
    duration: "4m 15s",
    desc: "Key technical trade-offs from Sprint Planning and Architecture Review.",
    sampleQuote:
      "Transcript ingestion p95 latency dropped from 1.8 seconds down to 410 milliseconds, and SQLite foreign keys pragma ensures clean cascade deletion.",
  },
  {
    id: 3,
    title: "Executive Launch Highlights",
    speaker: "Komal Garg",
    timestamp: "00:35 – 01:22",
    clips: 6,
    duration: "5m 10s",
    desc: "Shareable 45-second soundbites summarizing Q4 KPIs.",
    sampleQuote:
      "After shipping the simplified three-step onboarding checklist, day-one activation jumped from 42 percent to 54 percent across new workspaces.",
  },
];

export default function PlaylistsPage() {
  const [playingId, setPlayingId] = useState<number | null>(null);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleTogglePlay = (pl: (typeof PLAYLISTS)[number]) => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    if (playingId === pl.id) {
      setPlayingId(null);
      return;
    }

    setPlayingId(pl.id);

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      const synth = window.speechSynthesis;
      const utter = new SpeechSynthesisUtterance(pl.sampleQuote);
      const voices = synth.getVoices().filter((v) => v.lang.toLowerCase().startsWith("en"));
      if (voices.length > 0) {
        utter.voice = voices[pl.id % voices.length];
      }
      utter.rate = 1;
      utter.volume = 0.95;
      utter.onend = () => setPlayingId((cur) => (cur === pl.id ? null : cur));
      utter.onerror = () => setPlayingId((cur) => (cur === pl.id ? null : cur));
      synth.speak(utter);
    }
  };

  return (
    <AppShell title="Soundbites & Playlists">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="ff-hero-banner animate-fade-up flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#6C5CE7]/15 px-2.5 py-0.5 text-xs font-semibold text-[#6C5CE7] dark:bg-white/10 dark:text-[#C4B5FD]">
              <Sparkles className="h-3.5 w-3.5" />
              Soundbite Reels · Interactive Voice Preview
            </span>
            <h2 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
              Soundbites &amp; Playlists
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Bundle key moments into shareable highlight reels, or clip live soundbites inside any Meeting Detail view.
            </p>
          </div>
          <Link
            href="/meetings"
            className="ff-btn-primary inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold"
          >
            Clip in Meetings
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 animate-fade-up">
          {PLAYLISTS.map((pl) => {
            const isPlaying = playingId === pl.id;
            return (
              <div key={pl.id} className="ff-card flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between">
                    <FolderKanban className="h-5 w-5 text-[#6C5CE7]" />
                    <span className="ff-surface rounded-full px-2.5 py-0.5 text-[11px] font-medium text-slate-700 dark:text-slate-300">
                      {pl.clips} clips · {pl.duration}
                    </span>
                  </div>
                  <h3 className="mt-3 text-sm font-semibold text-slate-900 dark:text-slate-50">
                    {pl.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{pl.desc}</p>

                  <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <User className="h-3 w-3" />
                      {pl.speaker}
                    </span>
                    <span className="font-mono text-[#6C5CE7] dark:text-[#A78BFA]">
                      {pl.timestamp}
                    </span>
                  </div>

                  {/* Animated waveform bars */}
                  <div className="mt-3 flex h-6 items-end gap-1" aria-hidden="true">
                    {[40, 75, 55, 95, 60, 85, 45, 70, 90, 50, 65, 80].map((h, i) => (
                      <span
                        key={i}
                        className={`flex-1 rounded-full bg-[#6C5CE7]/70 transition-all ${
                          isPlaying ? "animate-eq-bar" : ""
                        }`}
                        style={{
                          height: `${h}%`,
                          animationDelay: `${i * 0.08}s`,
                        }}
                      />
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleTogglePlay(pl)}
                  className={`mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all ${
                    isPlaying
                      ? "ff-btn-primary"
                      : "ff-surface text-slate-800 hover:border-[#6C5CE7]/50 dark:text-slate-200"
                  }`}
                >
                  {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {isPlaying ? "Pause Reel Preview" : "Play Reel Preview"}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}

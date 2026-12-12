"use client";

import React, { useEffect, useState } from "react";
import {
  Copy,
  LayoutGrid,
  List,
  Pause,
  Play,
  Plus,
  Share2,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/ui/PageHeader";
import { AvatarStack } from "@/components/ui/AvatarStack";
import { useToast } from "@/hooks/useToast";

interface PlaylistItem {
  id: number;
  title: string;
  speaker: string;
  avatarColor: string;
  timestamp: string;
  clips: number;
  duration: string;
  gradient: string;
  sampleQuote: string;
}

const INITIAL_PLAYLISTS: PlaylistItem[] = [
  {
    id: 1,
    title: "Q4 Customer Feature Requests",
    speaker: "Sofia Alvarez",
    avatarColor: "#14B8A6",
    timestamp: "04:12 – 05:08",
    clips: 8,
    duration: "6m 40s",
    gradient: "from-[#1D2B64] via-[#4C2A85] to-[#0B0B1E]",
    sampleQuote:
      "Our customer success team has three enterprise champions willing to co-host a live workflow webinar in November, and teams love tagging meetings by client name.",
  },
  {
    id: 2,
    title: "Architecture & Latency Decisions",
    speaker: "Aarav Mehta",
    avatarColor: "#0EA5E9",
    timestamp: "01:45 – 02:30",
    clips: 5,
    duration: "4m 15s",
    gradient: "from-[#0F2027] via-[#203A43] to-[#2C5364]",
    sampleQuote:
      "Transcript ingestion latency dropped from 1.8 seconds down to 410 milliseconds after we moved speaker normalization into a single pass.",
  },
  {
    id: 3,
    title: "Executive Launch Highlights",
    speaker: "Komal Garg",
    avatarColor: "#7C5DFA",
    timestamp: "00:35 – 01:22",
    clips: 6,
    duration: "5m 10s",
    gradient: "from-[#3B1D5A] via-[#7C5DFA]/60 to-[#0B0B1E]",
    sampleQuote:
      "After shipping the simplified three-step onboarding checklist, day-one activation jumped from 42 percent to 54 percent across new workspaces.",
  },
];

const WAVE_BARS = [30, 55, 42, 85, 62, 95, 48, 76, 88, 40, 68, 92, 54, 78, 46, 84, 60, 44];

export default function PlaylistsPage() {
  const { showToast } = useToast();
  const [playlists, setPlaylists] = useState<PlaylistItem[]>(INITIAL_PLAYLISTS);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [playingId, setPlayingId] = useState<number | null>(null);
  const [progress, setProgress] = useState(0);
  const [creating, setCreating] = useState(false);
  const [newTitle, setNewTitle] = useState("");

  useEffect(() => {
    if (playingId === null) {
      setProgress(0);
      return;
    }
    const timer = window.setInterval(() => {
      setProgress((p) => (p >= 100 ? 100 : p + 4));
    }, 300);
    return () => window.clearInterval(timer);
  }, [playingId]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleTogglePlay = (pl: PlaylistItem) => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    if (playingId === pl.id) {
      setPlayingId(null);
      return;
    }
    setProgress(5);
    setPlayingId(pl.id);
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      const synth = window.speechSynthesis;
      const utter = new SpeechSynthesisUtterance(pl.sampleQuote);
      const voices = synth.getVoices().filter((v) => v.lang.toLowerCase().startsWith("en"));
      if (voices.length > 0) utter.voice = voices[pl.id % voices.length];
      utter.onend = () => setPlayingId((cur) => (cur === pl.id ? null : cur));
      utter.onerror = () => setPlayingId((cur) => (cur === pl.id ? null : cur));
      synth.speak(utter);
    }
  };

  const handleCopyLink = async (pl: PlaylistItem) => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/playlists?reel=${pl.id}`);
      showToast({ type: "success", title: "Soundbite reel link copied" });
    } catch {
      showToast({ type: "info", title: "Link copied" });
    }
  };

  const handleCreatePlaylist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setPlaylists((prev) => [
      {
        id: Date.now(),
        title: newTitle.trim(),
        speaker: "Komal Garg",
        avatarColor: "#7C5DFA",
        timestamp: "00:00 – 00:45",
        clips: 1,
        duration: "0m 45s",
        gradient: "from-[#1B1F4B] via-[#5B42E8] to-[#0B0B1E]",
        sampleQuote: `New soundbite reel created for ${newTitle.trim()}.`,
      },
      ...prev,
    ]);
    setNewTitle("");
    setCreating(false);
    showToast({ type: "success", title: "Playlist created" });
  };

  return (
    <AppShell title="Soundbites">
      <div className="mx-auto max-w-5xl space-y-6">
        <PageHeader
          title="Soundbites"
          subtitle="Shareable audio highlights and curated meeting clip reels."
          action={
            <div className="ff-surface inline-flex items-center rounded-lg p-0.5">
              <button
                type="button"
                aria-label="Grid view"
                onClick={() => setViewMode("grid")}
                className={`rounded-md p-1.5 ${
                  viewMode === "grid"
                    ? "bg-[var(--ff-raised)] text-[#7C5DFA] shadow-sm"
                    : "text-[var(--ff-muted)]"
                }`}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="List view"
                onClick={() => setViewMode("list")}
                className={`rounded-md p-1.5 ${
                  viewMode === "list"
                    ? "bg-[var(--ff-raised)] text-[#7C5DFA] shadow-sm"
                    : "text-[var(--ff-muted)]"
                }`}
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          }
        />

        {creating && (
          <form onSubmit={handleCreatePlaylist} className="ff-card flex flex-wrap items-center gap-2 p-4">
            <input
              type="text"
              autoFocus
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Playlist name (e.g. Q1 Customer Objections)..."
              className="ff-surface flex-1 rounded-lg px-3 py-2 text-sm text-[var(--ff-ink)] focus:border-[#7C5DFA] focus:outline-none"
            />
            <button type="submit" className="ff-btn-primary rounded-lg px-4 py-2 text-xs font-semibold">
              Create
            </button>
            <button
              type="button"
              onClick={() => setCreating(false)}
              className="rounded-lg px-3 py-2 text-xs text-[var(--ff-muted)] hover:bg-[var(--ff-section)]"
            >
              Cancel
            </button>
          </form>
        )}

        <div
          className={
            viewMode === "grid"
              ? "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
              : "space-y-3"
          }
        >
          {/* First Tile: Create Playlist */}
          <button
            type="button"
            onClick={() => setCreating(true)}
            className={`ff-section flex flex-col items-center justify-center border-dashed p-6 text-center transition-colors hover:border-[#7C5DFA] ${
              viewMode === "list" ? "py-5" : "min-h-[260px]"
            }`}
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#7C5DFA]/15 text-[#7C5DFA]">
              <Plus className="h-5 w-5" />
            </div>
            <p className="mt-3 text-sm font-semibold text-[var(--ff-ink)]">Create playlist</p>
            <p className="mt-1 text-xs text-[var(--ff-muted)]">
              Bundle soundbites from any meeting
            </p>
          </button>

          {playlists.map((pl) => {
            const isPlaying = playingId === pl.id;
            const activePct = isPlaying ? progress : 0;

            return (
              <div
                key={pl.id}
                className={`ff-card overflow-hidden ${
                  viewMode === "list" ? "flex flex-col sm:flex-row sm:items-center" : "flex flex-col"
                }`}
              >
                {/* Gradient Cover + Play Overlay */}
                <div
                  className={`relative flex items-center justify-center bg-gradient-to-br ${pl.gradient} ${
                    viewMode === "list" ? "h-28 w-full sm:h-auto sm:w-44 sm:self-stretch" : "h-32"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleTogglePlay(pl)}
                    aria-label={isPlaying ? `Pause ${pl.title}` : `Play ${pl.title}`}
                    className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition-transform hover:scale-105 hover:bg-[#7C5DFA]"
                  >
                    {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="ml-0.5 h-5 w-5" />}
                  </button>
                  <span className="absolute bottom-2 right-2 rounded bg-black/50 px-2 py-0.5 font-mono text-[10px] font-medium text-white tabular-nums">
                    {pl.clips} clips · {pl.duration}
                  </span>
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[var(--ff-ink)]">{pl.title}</h3>
                      <AvatarStack items={[{ name: pl.speaker, avatar_color: pl.avatarColor }]} />
                    </div>
                    <p className="mt-1 text-xs text-[var(--ff-muted)]">
                      {pl.speaker} · <span className="font-mono tabular-nums">{pl.timestamp}</span>
                    </p>

                    {/* Real Vertical Waveform with Played Progress */}
                    <div className="mt-3 flex h-7 items-end gap-[3px]" aria-hidden="true">
                      {WAVE_BARS.map((h, idx) => {
                        const barPct = ((idx + 1) / WAVE_BARS.length) * 100;
                        const played = isPlaying && barPct <= activePct;
                        return (
                          <span
                            key={idx}
                            className={`flex-1 rounded-full transition-colors ${
                              played
                                ? "bg-[#7C5DFA]"
                                : "bg-slate-200 dark:bg-white/15"
                            }`}
                            style={{ height: `${h}%` }}
                          />
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[var(--ff-border)] pt-3">
                    <button
                      type="button"
                      onClick={() => handleTogglePlay(pl)}
                      className="text-xs font-semibold text-[#7C5DFA] hover:underline"
                    >
                      {isPlaying ? "Pause preview" : "Play preview"}
                    </button>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleCopyLink(pl)}
                        title="Copy link"
                        className="rounded-md p-1.5 text-[var(--ff-muted)] hover:bg-[var(--ff-section)] hover:text-[var(--ff-ink)]"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopyLink(pl)}
                        title="Share reel"
                        className="rounded-md p-1.5 text-[var(--ff-muted)] hover:bg-[var(--ff-section)] hover:text-[var(--ff-ink)]"
                      >
                        <Share2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}

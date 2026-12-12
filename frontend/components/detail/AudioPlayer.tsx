"use client";

import React from "react";
import { Pause, Play, Repeat, RotateCcw, RotateCw, Volume2, VolumeX, X } from "lucide-react";
import { formatTimestamp } from "@/lib/format";
import type { ActivePlaybackRange } from "@/hooks/useMeetingPlayer";

interface AudioPlayerProps {
  currentTime: number;
  duration: number;
  isPlaying: boolean;
  playbackRate: number;
  isMuted?: boolean;
  volume?: number;
  activeSpeaker?: string;
  activeRange?: ActivePlaybackRange | null;
  onClearRange?: () => void;
  onTogglePlay: () => void;
  onSeek: (seconds: number) => void;
  onRateChange: (rate: number) => void;
  onToggleMute?: () => void;
  onVolumeChange?: (volume: number) => void;
}

const RATES = [0.5, 0.75, 1, 1.25, 1.5, 2];

export function AudioPlayer({
  currentTime,
  duration,
  isPlaying,
  playbackRate,
  isMuted = false,
  volume = 0.9,
  activeSpeaker,
  activeRange,
  onClearRange,
  onTogglePlay,
  onSeek,
  onRateChange,
  onToggleMute,
  onVolumeChange,
}: AudioPlayerProps) {
  const pct = duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

  return (
    <div className="ff-card p-4">
      {activeRange && (
        <div className="mb-3 flex items-center justify-between gap-2 rounded-lg border border-brand-200 bg-brand-50/70 px-3 py-1.5 text-xs font-medium text-brand-700 dark:border-brand-500/40 dark:bg-brand-500/15 dark:text-brand-200">
          <span className="flex items-center gap-1.5 truncate">
            <Repeat className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">
              Looping clip: <strong>{activeRange.title}</strong> (
              {formatTimestamp(activeRange.start)} – {formatTimestamp(activeRange.end)})
            </span>
          </span>
          {onClearRange && (
            <button
              type="button"
              onClick={onClearRange}
              className="inline-flex shrink-0 items-center gap-1 rounded px-1.5 py-0.5 hover:bg-brand-100 dark:hover:bg-brand-500/25"
            >
              <X className="h-3 w-3" />
              Exit
            </button>
          )}
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onSeek(currentTime - 10)}
            aria-label="Rewind 10 seconds"
            title="Rewind 10s"
            className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? "Pause playback" : "Start playback"}
            className="ff-btn-primary flex h-10 w-10 items-center justify-center rounded-full"
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="ml-0.5 h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => onSeek(currentTime + 10)}
            aria-label="Forward 10 seconds"
            title="Forward 10s"
            className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <RotateCw className="h-4 w-4" />
          </button>

          <div className="ml-2 flex items-baseline gap-1 font-mono text-xs">
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {formatTimestamp(currentTime)}
            </span>
            <span className="text-slate-400">/</span>
            <span className="text-slate-500 dark:text-slate-400">
              {formatTimestamp(duration)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/25 bg-rose-500/10 px-2 py-0.5 text-[10px] font-bold tracking-wide text-rose-600 dark:text-rose-400">
            <span className={`h-1.5 w-1.5 rounded-full bg-rose-500 ${isPlaying ? "animate-ping" : ""}`} />
            REC
          </span>
          {activeSpeaker && (
            <span className="hidden sm:inline-flex items-center gap-2 rounded-full border border-[#7C5DFA]/30 bg-[#7C5DFA]/10 px-2.5 py-1 text-[11px] font-medium text-[#7C5DFA] dark:text-[#C4B5FD]">
              <span className="flex h-3.5 items-end gap-[2px]" aria-hidden="true">
                {[0, 1, 2, 3].map((bar) => (
                  <span
                    key={bar}
                    className={`w-[2px] rounded-full bg-[#7C5DFA] transition-all ${
                      isPlaying ? "h-3.5 animate-eq-bar" : "h-1.5 opacity-60"
                    }`}
                    style={{ animationDelay: `${bar * 0.14}s` }}
                  />
                ))}
              </span>
              {activeSpeaker}
            </span>
          )}

          <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 dark:border-slate-700 dark:bg-slate-800">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={isMuted ? "Unmute voice playback" : "Mute voice playback"}
              title={isMuted ? "Unmute voice" : "Mute voice"}
              className="text-slate-600 hover:text-brand-600 dark:text-slate-300 dark:hover:text-brand-400"
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="h-3.5 w-3.5 text-rose-500" />
              ) : (
                <Volume2 className="h-3.5 w-3.5" />
              )}
            </button>
            <input
              type="range"
              aria-label="Voice volume"
              min={0}
              max={1}
              step={0.05}
              value={isMuted ? 0 : volume}
              onChange={(e) => onVolumeChange?.(Number(e.target.value))}
              className="h-1 w-14 cursor-pointer accent-brand-600"
            />
          </div>

          <select
            aria-label="Playback speed"
            value={playbackRate}
            onChange={(e) => onRateChange(Number(e.target.value))}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-semibold text-slate-700 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {RATES.map((rate) => (
              <option key={rate} value={rate}>
                {rate}x
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Violet waveform scrubber pill */}
      <div className="mt-3 flex items-center gap-2 rounded-full border border-slate-200 bg-[#F1F3F9] px-3 py-1.5 dark:border-white/10 dark:bg-[#191D30]">
        <div className="relative flex h-6 flex-1 items-center">
          <div className="flex h-full w-full items-center gap-[3px]" aria-hidden="true">
            {Array.from({ length: 44 }).map((_, idx) => {
              const barPct = ((idx + 1) / 44) * 100;
              const filled = barPct <= pct;
              const heights = [35, 65, 45, 90, 55, 75, 40, 85, 60, 50, 80, 45];
              const h = heights[idx % heights.length];
              return (
                <span
                  key={idx}
                  className={`flex-1 rounded-full transition-colors ${
                    filled
                      ? "bg-[#7C5DFA]"
                      : "bg-slate-300 dark:bg-white/15"
                  }`}
                  style={{ height: `${h}%` }}
                />
              );
            })}
          </div>
          <input
            type="range"
            aria-label="Seek timeline"
            min={0}
            max={duration}
            step={0.5}
            value={currentTime}
            onChange={(e) => onSeek(Number(e.target.value))}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
        </div>
      </div>
    </div>
  );
}

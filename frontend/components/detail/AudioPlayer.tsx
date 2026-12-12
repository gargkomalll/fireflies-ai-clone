"use client";

import React from "react";
import { Pause, Play, RotateCcw, RotateCw, Volume2 } from "lucide-react";
import { formatTimestamp } from "@/lib/format";

interface AudioPlayerProps {
  currentTime: number;
  duration: number;
  isPlaying: boolean;
  playbackRate: number;
  activeSpeaker?: string;
  onTogglePlay: () => void;
  onSeek: (seconds: number) => void;
  onRateChange: (rate: number) => void;
}

const RATES = [0.5, 0.75, 1, 1.25, 1.5, 2];

export function AudioPlayer({
  currentTime,
  duration,
  isPlaying,
  playbackRate,
  activeSpeaker,
  onTogglePlay,
  onSeek,
  onRateChange,
}: AudioPlayerProps) {
  const pct = duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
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
            className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-600 text-white shadow-sm transition-transform hover:bg-brand-700 active:scale-95"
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
          {activeSpeaker && (
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-medium text-brand-700 dark:bg-brand-500/15 dark:text-brand-200">
              <Volume2 className={`h-3 w-3 ${isPlaying ? "animate-pulse" : ""}`} />
              {activeSpeaker}
            </span>
          )}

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

      <div className="mt-3 flex items-center gap-2">
        <div className="relative flex h-5 flex-1 items-center">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-brand-600 transition-[width] duration-75"
              style={{ width: `${pct}%` }}
            />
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

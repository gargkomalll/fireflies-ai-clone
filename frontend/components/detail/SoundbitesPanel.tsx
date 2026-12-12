"use client";

import React, { useEffect, useState } from "react";
import { Play, Plus, Scissors, Square, Trash2 } from "lucide-react";
import { api } from "@/lib/api";
import { formatTimestamp } from "@/lib/format";
import { useToast } from "@/hooks/useToast";
import type { ActivePlaybackRange } from "@/hooks/useMeetingPlayer";
import type { Soundbite, TranscriptSegment } from "@/types/meeting";

interface SoundbitesPanelProps {
  meetingId: number;
  durationSeconds: number;
  soundbites: Soundbite[];
  prefillSegment: TranscriptSegment | null;
  activeRange: ActivePlaybackRange | null;
  onClearPrefill: () => void;
  onPlayRange: (range: ActivePlaybackRange) => void;
  onClearRange: () => void;
  onRefresh: () => Promise<void>;
}

export function SoundbitesPanel({
  meetingId,
  durationSeconds,
  soundbites,
  prefillSegment,
  activeRange,
  onClearPrefill,
  onPlayRange,
  onClearRange,
  onRefresh,
}: SoundbitesPanelProps) {
  const { showToast } = useToast();
  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState("");
  const [startSec, setStartSec] = useState("0");
  const [endSec, setEndSec] = useState("30");
  const [speakerName, setSpeakerName] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!prefillSegment) return;
    setCreating(true);
    setTitle(
      prefillSegment.text.length > 48
        ? `${prefillSegment.text.slice(0, 45)}...`
        : prefillSegment.text
    );
    setStartSec(String(Math.floor(prefillSegment.start_time)));
    setEndSec(String(Math.ceil(prefillSegment.end_time)));
    setSpeakerName(prefillSegment.speaker_name);
  }, [prefillSegment]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const start = Number(startSec);
    const end = Number(endSec);
    if (!title.trim()) {
      showToast({ type: "error", title: "Soundbite title is required" });
      return;
    }
    if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || end <= start) {
      showToast({
        type: "error",
        title: "Invalid timestamp range",
        description: "End seconds must be greater than start seconds.",
      });
      return;
    }
    setSaving(true);
    try {
      await api.createSoundbite(meetingId, {
        title: title.trim(),
        start_time: start,
        end_time: Math.min(durationSeconds, end),
        segment_id: prefillSegment?.id ?? null,
        speaker_name: speakerName.trim() || null,
      });
      setTitle("");
      setCreating(false);
      onClearPrefill();
      await onRefresh();
      showToast({ type: "success", title: "Soundbite saved" });
    } catch (errObj) {
      showToast({
        type: "error",
        title: "Failed to save soundbite",
        description: errObj instanceof Error ? errObj.message : "Error",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await api.deleteSoundbite(id);
      if (activeRange?.id === id) onClearRange();
      await onRefresh();
      showToast({ type: "success", title: "Soundbite deleted" });
    } catch {
      showToast({ type: "error", title: "Could not delete soundbite" });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
            <Scissors className="h-4 w-4 text-brand-600 dark:text-brand-200" />
            Soundbites &amp; Clips
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Save timestamped highlights and loop them directly in the player.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            onClearPrefill();
            setCreating((v) => !v);
          }}
          className="inline-flex items-center gap-1 rounded-lg bg-brand-50 px-2.5 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-100 dark:bg-brand-500/20 dark:text-brand-200"
        >
          <Plus className="h-3.5 w-3.5" />
          New Clip
        </button>
      </div>

      {creating && (
        <form
          onSubmit={handleCreate}
          className="space-y-3 rounded-xl border border-brand-200 bg-white p-4 shadow-sm dark:border-brand-500/40 dark:bg-slate-900"
        >
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Clip title (e.g. Activation metric win)"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-[11px] font-medium text-slate-500">
                Start (sec)
              </label>
              <input
                type="number"
                min={0}
                value={startSec}
                onChange={(e) => setStartSec(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-500">
                End (sec)
              </label>
              <input
                type="number"
                min={1}
                value={endSec}
                onChange={(e) => setEndSec(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-500">
                Speaker
              </label>
              <input
                type="text"
                value={speakerName}
                onChange={(e) => setSpeakerName(e.target.value)}
                placeholder="Optional"
                className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setCreating(false);
                onClearPrefill();
              }}
              className="rounded-lg px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-brand-700 disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Soundbite"}
            </button>
          </div>
        </form>
      )}

      <div className="space-y-2.5">
        {soundbites.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-white p-6 text-center text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900">
            No soundbites yet. Hover any transcript line and click the scissors icon to clip it.
          </div>
        ) : (
          soundbites.map((sb) => {
            const isLooping = activeRange?.id === sb.id;
            return (
              <div
                key={sb.id}
                className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 shadow-sm transition-colors ${
                  isLooping
                    ? "border-brand-300 bg-brand-50/60 dark:border-brand-500/40 dark:bg-brand-500/10"
                    : "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                }`}
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {sb.title}
                  </p>
                  <div className="mt-1 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-medium text-brand-600 dark:bg-slate-800 dark:text-brand-200">
                      {formatTimestamp(sb.start_time)} – {formatTimestamp(sb.end_time)}
                    </span>
                    {sb.speaker_name && <span>{sb.speaker_name}</span>}
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      isLooping
                        ? onClearRange()
                        : onPlayRange({
                            id: sb.id,
                            title: sb.title,
                            start: sb.start_time,
                            end: sb.end_time,
                          })
                    }
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                      isLooping
                        ? "bg-brand-600 text-white"
                        : "bg-brand-50 text-brand-700 hover:bg-brand-100 dark:bg-brand-500/20 dark:text-brand-200"
                    }`}
                  >
                    {isLooping ? (
                      <>
                        <Square className="h-3 w-3" />
                        Stop
                      </>
                    ) : (
                      <>
                        <Play className="h-3 w-3" />
                        Play
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(sb.id)}
                    aria-label="Delete soundbite"
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

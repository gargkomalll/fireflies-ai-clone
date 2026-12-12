"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { TranscriptSegment } from "@/types/meeting";

export interface ActivePlaybackRange {
  id?: number;
  title: string;
  start: number;
  end: number;
}

export function useMeetingPlayer(durationSeconds: number, segments: TranscriptSegment[]) {
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [activeRange, setActiveRange] = useState<ActivePlaybackRange | null>(null);
  const lastTickRef = useRef<number | null>(null);

  const safeDuration = useMemo(() => {
    const maxSeg = segments.length > 0 ? segments[segments.length - 1].end_time : 0;
    return Math.max(durationSeconds || 0, maxSeg, 60);
  }, [durationSeconds, segments]);

  useEffect(() => {
    if (!isPlaying) {
      lastTickRef.current = null;
      return;
    }

    // Drive simulated playback via elapsed wall-clock deltas scaled by playbackRate
    lastTickRef.current = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const prev = lastTickRef.current ?? now;
      lastTickRef.current = now;
      const deltaSeconds = ((now - prev) / 1000) * playbackRate;

      setCurrentTime((t) => {
        const next = t + deltaSeconds;
        if (activeRange && next >= activeRange.end) {
          // Loop cleanly inside the selected soundbite range
          return activeRange.start;
        }
        if (next >= safeDuration) {
          setIsPlaying(false);
          return safeDuration;
        }
        return next;
      });
    }, 100);

    return () => window.clearInterval(timer);
  }, [isPlaying, playbackRate, safeDuration, activeRange]);

  const seekTo = useCallback(
    (seconds: number) => {
      const clamped = Math.max(0, Math.min(safeDuration, seconds));
      if (activeRange && (clamped < activeRange.start || clamped > activeRange.end)) {
        setActiveRange(null);
      }
      setCurrentTime(clamped);
    },
    [safeDuration, activeRange]
  );

  const playRange = useCallback(
    (range: ActivePlaybackRange) => {
      const start = Math.max(0, Math.min(safeDuration, range.start));
      const end = Math.max(start + 1, Math.min(safeDuration, range.end));
      setActiveRange({ ...range, start, end });
      setCurrentTime(start);
      setIsPlaying(true);
    },
    [safeDuration]
  );

  const clearRange = useCallback(() => {
    setActiveRange(null);
  }, []);

  const togglePlay = useCallback(() => {
    setIsPlaying((prev) => {
      if (!prev && currentTime >= safeDuration) {
        setCurrentTime(0);
      }
      return !prev;
    });
  }, [currentTime, safeDuration]);

  const activeSegmentId = useMemo(() => {
    if (segments.length === 0) return null;
    // Direct containment match
    const exact = segments.find(
      (s) => currentTime >= s.start_time && currentTime <= s.end_time
    );
    if (exact) return exact.id;
    // Otherwise pick the latest segment that started at or before currentTime
    let candidate: TranscriptSegment | null = null;
    for (const seg of segments) {
      if (seg.start_time <= currentTime) {
        candidate = seg;
      } else {
        break;
      }
    }
    return candidate ? candidate.id : segments[0].id;
  }, [currentTime, segments]);

  return {
    currentTime,
    duration: safeDuration,
    isPlaying,
    playbackRate,
    activeSegmentId,
    activeRange,
    setIsPlaying,
    setPlaybackRate,
    seekTo,
    playRange,
    clearRange,
    togglePlay,
  };
}

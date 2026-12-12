"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { TranscriptSegment } from "@/types/meeting";

export interface ActivePlaybackRange {
  id?: number;
  title: string;
  start: number;
  end: number;
}

const PITCH_PROFILES = [1.0, 0.92, 1.08, 0.96, 1.04];

function cleanSpeechText(raw: string): string {
  return raw
    .replace(/^\[\d{1,2}:\d{2}(?::\d{2})?\]\s*[^:]+:\s*/, "")
    .trim();
}

function playFallbackTone(volume: number) {
  if (typeof window === "undefined" || volume <= 0) return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;
  try {
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = 523.25;
    gain.gain.setValueAtTime(Math.min(0.08, volume * 0.08), ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.14);
    osc.onended = () => ctx.close().catch(() => {});
  } catch {
    // ignore Web Audio errors
  }
}

export function useMeetingPlayer(durationSeconds: number, segments: TranscriptSegment[]) {
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState<number>(0.9);
  const [activeRange, setActiveRange] = useState<ActivePlaybackRange | null>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  const lastTickRef = useRef<number | null>(null);
  const lastSpokenSegRef = useRef<number | null>(null);

  const safeDuration = useMemo(() => {
    const maxSeg = segments.length > 0 ? segments[segments.length - 1].end_time : 0;
    return Math.max(durationSeconds || 0, maxSeg, 60);
  }, [durationSeconds, segments]);

  const speakerList = useMemo(
    () => Array.from(new Set(segments.map((s) => s.speaker_name))),
    [segments]
  );

  // Load browser speechSynthesis voices
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    const updateVoices = () => {
      const list = synth.getVoices();
      if (list.length > 0) setVoices(list);
    };
    updateVoices();
    synth.addEventListener?.("voiceschanged", updateVoices);
    return () => {
      synth.removeEventListener?.("voiceschanged", updateVoices);
      synth.cancel();
    };
  }, []);

  const cancelSpeech = useCallback(() => {
    lastSpokenSegRef.current = null;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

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
          lastSpokenSegRef.current = null;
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

  const activeSegmentId = useMemo(() => {
    if (segments.length === 0) return null;
    const exact = segments.find(
      (s) => currentTime >= s.start_time && currentTime <= s.end_time
    );
    if (exact) return exact.id;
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

  const speakSegment = useCallback(
    (seg: TranscriptSegment) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        playFallbackTone(volume);
        return;
      }
      const synth = window.speechSynthesis;
      synth.cancel();
      const text = cleanSpeechText(seg.text);
      if (!text) return;

      const availableVoices = voices.length > 0 ? voices : synth.getVoices();
      const englishVoices = availableVoices.filter((v) =>
        v.lang.toLowerCase().startsWith("en")
      );
      const pool = englishVoices.length > 0 ? englishVoices : availableVoices;

      const speakerIdx = Math.max(0, speakerList.indexOf(seg.speaker_name));
      const utter = new SpeechSynthesisUtterance(text);
      if (pool.length > 0) {
        utter.voice = pool[speakerIdx % pool.length];
      } else {
        playFallbackTone(volume);
      }
      utter.pitch = PITCH_PROFILES[speakerIdx % PITCH_PROFILES.length];
      utter.rate = Math.min(2, Math.max(0.5, playbackRate));
      utter.volume = Math.min(1, Math.max(0, volume));
      synth.speak(utter);
    },
    [voices, speakerList, playbackRate, volume]
  );

  // Sync speechSynthesis whenever playing state, active segment, mute, or volume changes
  useEffect(() => {
    if (!isPlaying || isMuted || activeSegmentId === null) {
      cancelSpeech();
      return;
    }
    if (lastSpokenSegRef.current === activeSegmentId) return;
    const seg = segments.find((s) => s.id === activeSegmentId);
    if (!seg) return;
    lastSpokenSegRef.current = activeSegmentId;
    speakSegment(seg);
  }, [isPlaying, isMuted, activeSegmentId, segments, speakSegment, cancelSpeech]);

  const seekTo = useCallback(
    (seconds: number) => {
      const clamped = Math.max(0, Math.min(safeDuration, seconds));
      if (activeRange && (clamped < activeRange.start || clamped > activeRange.end)) {
        setActiveRange(null);
      }
      cancelSpeech();
      setCurrentTime(clamped);
    },
    [safeDuration, activeRange, cancelSpeech]
  );

  const playRange = useCallback(
    (range: ActivePlaybackRange) => {
      const start = Math.max(0, Math.min(safeDuration, range.start));
      const end = Math.max(start + 1, Math.min(safeDuration, range.end));
      cancelSpeech();
      setActiveRange({ ...range, start, end });
      setCurrentTime(start);
      setIsPlaying(true);
    },
    [safeDuration, cancelSpeech]
  );

  const clearRange = useCallback(() => {
    setActiveRange(null);
  }, []);

  const togglePlay = useCallback(() => {
    setIsPlaying((prev) => {
      const next = !prev;
      if (!next) {
        cancelSpeech();
      } else {
        if (currentTime >= safeDuration) {
          setCurrentTime(0);
        }
        if (!isMuted && (typeof window === "undefined" || !("speechSynthesis" in window))) {
          playFallbackTone(volume);
        }
      }
      return next;
    });
  }, [currentTime, safeDuration, isMuted, volume, cancelSpeech]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      if (!prev) cancelSpeech();
      return !prev;
    });
  }, [cancelSpeech]);

  return {
    currentTime,
    duration: safeDuration,
    isPlaying,
    playbackRate,
    isMuted,
    volume,
    activeSegmentId,
    activeRange,
    setIsPlaying,
    setPlaybackRate,
    setVolume,
    toggleMute,
    seekTo,
    playRange,
    clearRange,
    togglePlay,
  };
}

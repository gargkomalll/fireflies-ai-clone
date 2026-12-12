import { ComingSoonPage } from "@/components/layout/ComingSoonPage";

export default function RecordingsPage() {
  return (
    <ComingSoonPage
      title="Recordings"
      headline="Live Audio & Video Capture Pipeline"
      description="Direct browser mic recording and cloud video capture with real-time speech-to-text diarization are queued for Phase 2."
      highlights={[
        "Real-time WebSocket streaming transcription",
        "Speaker diarization across 100+ languages",
        "Cloud MP4 / M4A media storage & waveform indexing",
        "Instant post-call processing into Meetings Library",
      ]}
    />
  );
}

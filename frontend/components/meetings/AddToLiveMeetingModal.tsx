"use client";

import React, { useState } from "react";
import { Bot, CheckCircle2, Link2, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/useToast";
import { Modal } from "@/components/ui/Modal";

interface AddToLiveMeetingModalProps {
  open: boolean;
  onClose: () => void;
}

export function AddToLiveMeetingModal({
  open,
  onClose,
}: AddToLiveMeetingModalProps) {
  const { showToast } = useToast();
  const [meetingUrl, setMeetingUrl] = useState("");
  const [botName, setBotName] = useState("Fred Notetaker");
  const [language, setLanguage] = useState("English (US)");
  const [scheduledPreview, setScheduledPreview] = useState<{
    url: string;
    botName: string;
    platform: string;
  } | null>(null);

  const detectPlatform = (url: string) => {
    const lower = url.toLowerCase();
    if (lower.includes("zoom.us")) return "Zoom";
    if (lower.includes("meet.google")) return "Google Meet";
    if (lower.includes("teams.microsoft") || lower.includes("teams.live")) return "MS Teams";
    return "Video Meeting";
  };

  const handleSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!meetingUrl.trim()) {
      showToast({ type: "error", title: "Please paste a meeting URL" });
      return;
    }
    const platform = detectPlatform(meetingUrl);
    setScheduledPreview({
      url: meetingUrl.trim(),
      botName: botName.trim() || "Fred Notetaker",
      platform,
    });
    showToast({
      type: "info",
      title: "Live Bot Coming Soon",
      description: `Preview staged for ${platform}. Real-time bot joining is coming in Phase 2.`,
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add to Live Meeting"
      subtitle="Invite Fred Notetaker to capture, transcribe, and summarize a live call"
    >
      <div className="space-y-4">
        <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-300">
          <Sparkles className="h-4 w-4 shrink-0" />
          <span>
            <strong>Live Bot Coming Soon:</strong> Real-time Zoom, Google Meet &amp; Teams bot
            joining is in preview. Use <strong>Upload Transcript</strong> for immediate AI summaries.
          </span>
        </div>

        <form onSubmit={handleSchedule} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Meeting Link (Zoom, Google Meet, or MS Teams)
            </label>
            <div className="relative mt-1">
              <Link2 className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="url"
                value={meetingUrl}
                onChange={(e) => setMeetingUrl(e.target.value)}
                placeholder="https://meet.google.com/abc-defg-hij"
                className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Bot Display Name
              </label>
              <input
                type="text"
                value={botName}
                onChange={(e) => setBotName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Transcription Language
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option>English (US)</option>
                <option>English (UK)</option>
                <option>Spanish</option>
                <option>French</option>
                <option>German</option>
              </select>
            </div>
          </div>

          {scheduledPreview && (
            <div className="rounded-xl border border-brand-200 bg-brand-50/50 p-3.5 dark:border-brand-500/40 dark:bg-brand-500/10">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 dark:text-brand-200">
                  <Bot className="h-4 w-4" />
                  {scheduledPreview.botName} · {scheduledPreview.platform}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-amber-700 ring-1 ring-amber-200 dark:bg-slate-900 dark:text-amber-300">
                  <CheckCircle2 className="h-3 w-3" />
                  Staged (Coming Soon)
                </span>
              </div>
              <p className="mt-1 truncate text-xs text-slate-600 dark:text-slate-300">
                {scheduledPreview.url}
              </p>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
            >
              Close
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
            >
              <Bot className="h-4 w-4" />
              Preview Live Join
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/useToast";
import type { MeetingDetail, MeetingListItem } from "@/types/meeting";
import { Modal } from "@/components/ui/Modal";

interface MeetingFormModalProps {
  open: boolean;
  onClose: () => void;
  editingMeeting?: MeetingListItem | null;
  onSaved: (meeting: MeetingDetail) => void;
}

const SAMPLE_TRANSCRIPT = `[00:05] Komal Garg: Thanks everyone for joining. Let's review our Q4 product launch goals.
[00:22] Aarav Mehta: Backend APIs and transcript indexing are ready for load testing this week.
[00:40] Priya Nair: I finished the responsive mobile layouts for the meeting detail page.
[00:58] Komal Garg: Great, let's finalize the release checklist by Thursday and confirm QA sign-off.`;

function toLocalDatetimeInput(iso?: string): string {
  const d = iso ? new Date(iso) : new Date();
  const offset = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - offset).toISOString().slice(0, 16);
}

export function MeetingFormModal({
  open,
  onClose,
  editingMeeting,
  onSaved,
}: MeetingFormModalProps) {
  const { showToast } = useToast();
  const isEdit = Boolean(editingMeeting);

  const [title, setTitle] = useState("");
  const [meetingDate, setMeetingDate] = useState(toLocalDatetimeInput());
  const [durationMinutes, setDurationMinutes] = useState("30");
  const [sourceType, setSourceType] = useState("zoom");
  const [participantsText, setParticipantsText] = useState("Komal Garg, Aarav Mehta");
  const [tagsText, setTagsText] = useState("Product");
  const [description, setDescription] = useState("");
  const [transcriptText, setTranscriptText] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setErrors({});
    if (editingMeeting) {
      setTitle(editingMeeting.title);
      setMeetingDate(toLocalDatetimeInput(editingMeeting.meeting_date));
      setDurationMinutes(String(Math.max(1, Math.round(editingMeeting.duration_seconds / 60))));
      setSourceType(editingMeeting.source_type);
      setParticipantsText(editingMeeting.participants.map((p) => p.name).join(", "));
      setTagsText(editingMeeting.tags.map((t) => t.name).join(", "));
      setDescription(editingMeeting.description || "");
      setTranscriptText("");
    } else {
      setTitle("");
      setMeetingDate(toLocalDatetimeInput());
      setDurationMinutes("30");
      setSourceType("zoom");
      setParticipantsText("Komal Garg, Aarav Mehta, Priya Nair");
      setTagsText("Product");
      setDescription("");
      setTranscriptText("");
    }
  }, [open, editingMeeting]);

  const validate = () => {
    const next: Record<string, string> = {};
    if (!title.trim()) next.title = "Meeting title is required.";
    const mins = Number(durationMinutes);
    if (!Number.isFinite(mins) || mins < 1 || mins > 1440) {
      next.duration = "Duration must be between 1 and 1440 minutes.";
    }
    if (!meetingDate) next.date = "Date and time are required.";
    if (!isEdit && transcriptText.trim().length < 10) {
      next.transcript = "Please enter at least 10 characters of transcript text.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const participants = participantsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const tags = tagsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const isoDate = new Date(meetingDate).toISOString();
    const durationSeconds = Math.round(Number(durationMinutes) * 60);

    setSubmitting(true);
    try {
      let saved: MeetingDetail;
      if (isEdit && editingMeeting) {
        saved = await api.updateMeeting(editingMeeting.id, {
          title: title.trim(),
          meeting_date: isoDate,
          duration_seconds: durationSeconds,
          source_type: sourceType,
          description: description.trim() || undefined,
          participants,
          tags,
        });
        showToast({ type: "success", title: "Meeting updated", description: saved.title });
      } else {
        saved = await api.createMeeting({
          title: title.trim(),
          meeting_date: isoDate,
          duration_seconds: durationSeconds,
          source_type: sourceType,
          description: description.trim() || undefined,
          participants,
          tags,
          transcript_text: transcriptText.trim(),
        });
        showToast({
          type: "success",
          title: "Meeting created",
          description: `Generated AI summary & ${saved.segments_count} transcript segments.`,
        });
      }
      onSaved(saved);
      onClose();
    } catch (errObj) {
      const msg = errObj instanceof Error ? errObj.message : "Failed to save meeting";
      showToast({ type: "error", title: "Save failed", description: msg });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? "Edit Meeting Metadata" : "New Meeting"}
      subtitle={
        isEdit
          ? "Update title, schedule, source, participants, and tags."
          : "Create a meeting with transcript text and automatic AI summary generation."
      }
      maxWidthClass="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Title *
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Q4 Product Launch Readiness"
            className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
          {errors.title && <p className="mt-1 text-xs text-rose-600">{errors.title}</p>}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Date & Time *
            </label>
            <input
              type="datetime-local"
              value={meetingDate}
              onChange={(e) => setMeetingDate(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
            {errors.date && <p className="mt-1 text-xs text-rose-600">{errors.date}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Duration (min) *
            </label>
            <input
              type="number"
              min={1}
              max={1440}
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
            {errors.duration && <p className="mt-1 text-xs text-rose-600">{errors.duration}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Source
            </label>
            <select
              value={sourceType}
              onChange={(e) => setSourceType(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="zoom">Zoom</option>
              <option value="google_meet">Google Meet</option>
              <option value="teams">Microsoft Teams</option>
              <option value="manual">Manual Note</option>
              <option value="upload">Uploaded</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Participants (comma-separated)
            </label>
            <input
              type="text"
              value={participantsText}
              onChange={(e) => setParticipantsText(e.target.value)}
              placeholder="Alice, Bob, Carol"
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Tags (comma-separated)
            </label>
            <input
              type="text"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="Product, Sprint"
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Description (optional)
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short meeting agenda or context"
            className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
        </div>

        {!isEdit && (
          <div>
            <div className="flex items-center justify-between">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Transcript Text *
              </label>
              <button
                type="button"
                onClick={() => setTranscriptText(SAMPLE_TRANSCRIPT)}
                className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700 dark:text-brand-200"
              >
                <Sparkles className="h-3 w-3" />
                Insert sample
              </button>
            </div>
            <textarea
              rows={6}
              value={transcriptText}
              onChange={(e) => setTranscriptText(e.target.value)}
              placeholder="[00:05] Alice: Welcome everyone!&#10;[00:18] Bob: Let's review our Q4 goals..."
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
            {errors.transcript && <p className="mt-1 text-xs text-rose-600">{errors.transcript}</p>}
          </div>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-brand-700 disabled:opacity-50"
          >
            {submitting ? "Saving..." : isEdit ? "Save Changes" : "Create Meeting"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

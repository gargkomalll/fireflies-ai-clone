"use client";

import React, { useState } from "react";
import { FileText, UploadCloud } from "lucide-react";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/useToast";
import type { MeetingDetail } from "@/types/meeting";
import { Modal } from "@/components/ui/Modal";

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_EXT = [".txt", ".vtt", ".json"];

interface UploadTranscriptModalProps {
  open: boolean;
  onClose: () => void;
  onUploaded: (meeting: MeetingDetail) => void;
}

export function UploadTranscriptModal({
  open,
  onClose,
  onUploaded,
}: UploadTranscriptModalProps) {
  const { showToast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [sourceType, setSourceType] = useState("upload");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const validateFile = (candidate: File): string | null => {
    const lower = candidate.name.toLowerCase();
    const validExt = ALLOWED_EXT.some((ext) => lower.endsWith(ext));
    if (!validExt) {
      return "Unsupported file format. Please upload a .txt, .vtt, or .json file.";
    }
    if (candidate.size > MAX_BYTES) {
      return "File exceeds the 5 MB size limit.";
    }
    if (candidate.size === 0) {
      return "Selected file is empty.";
    }
    return null;
  };

  const handleFilePick = (candidate: File | null) => {
    if (!candidate) return;
    const err = validateFile(candidate);
    if (err) {
      setError(err);
      setFile(null);
      return;
    }
    setError(null);
    setFile(candidate);
    if (!title.trim()) {
      const clean = candidate.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ");
      setTitle(clean.charAt(0).toUpperCase() + clean.slice(1));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError("Please select a .txt, .vtt, or .json transcript file.");
      return;
    }
    const err = validateFile(file);
    if (err) {
      setError(err);
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      if (title.trim()) fd.append("title", title.trim());
      fd.append("source_type", sourceType);
      const created = await api.uploadNewMeeting(fd);
      showToast({
        type: "success",
        title: "Transcript imported",
        description: `Created "${created.title}" with ${created.segments_count} segments.`,
      });
      setFile(null);
      setTitle("");
      setError(null);
      onUploaded(created);
      onClose();
    } catch (errObj) {
      const msg = errObj instanceof Error ? errObj.message : "Upload failed";
      setError(msg);
      showToast({ type: "error", title: "Upload failed", description: msg });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Upload Transcript"
      subtitle="Import .txt, .vtt, or .json transcripts (max 5 MB) to create a synced meeting."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <label
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleFilePick(e.dataTransfer.files?.[0] || null);
          }}
          className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/70 px-4 py-8 text-center transition-colors hover:border-brand-400 hover:bg-brand-50/30 dark:border-slate-700 dark:bg-slate-800/40"
        >
          <UploadCloud className="h-8 w-8 text-brand-600 dark:text-brand-200" />
          <p className="mt-2 text-sm font-medium text-slate-800 dark:text-slate-200">
            {file ? file.name : "Drop transcript file here or click to browse"}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Supports .txt, .vtt (WebVTT), and .json up to 5 MB
          </p>
          {file && (
            <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-brand-100 px-2.5 py-0.5 text-xs font-medium text-brand-700 dark:bg-brand-500/20 dark:text-brand-200">
              <FileText className="h-3 w-3" />
              {(file.size / 1024).toFixed(1)} KB ready
            </span>
          )}
          <input
            type="file"
            accept=".txt,.vtt,.json"
            className="hidden"
            onChange={(e) => handleFilePick(e.target.files?.[0] || null)}
          />
        </label>

        {error && (
          <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600 dark:bg-rose-950/40 dark:text-rose-400">
            {error}
          </p>
        )}

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Meeting Title (optional)
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Auto-detected from filename if omitted"
            className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Source Type
          </label>
          <select
            value={sourceType}
            onChange={(e) => setSourceType(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            <option value="upload">Uploaded Transcript</option>
            <option value="zoom">Zoom</option>
            <option value="google_meet">Google Meet</option>
            <option value="teams">Microsoft Teams</option>
          </select>
        </div>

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
            {submitting ? "Importing..." : "Import Transcript"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

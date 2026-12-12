"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  FileAudio,
  FileText,
  RefreshCw,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/useToast";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/ui/PageHeader";
import { FredMascot } from "@/components/landing/FredMascot";

interface UploadItem {
  id: string;
  name: string;
  size: string;
  kind: "transcript" | "media";
  step: 1 | 2 | 3 | 4; // 1 Uploaded, 2 Transcribing, 3 Summarizing, 4 Ready
  status: "processing" | "ready" | "failed";
  eta?: string;
  meetingId?: number;
}

const STEPS = ["Uploaded", "Transcribing", "Summarizing", "Ready"];

const INITIAL_UPLOADS: UploadItem[] = [
  {
    id: "u1",
    name: "Q4_Townhall_Recording.mp4",
    size: "42.8 MB",
    kind: "media",
    step: 3,
    status: "processing",
    eta: "~1 min left",
  },
  {
    id: "u2",
    name: "Customer_Discovery_Call_14.m4a",
    size: "18.4 MB",
    kind: "media",
    step: 2,
    status: "processing",
    eta: "~2 min left",
  },
  {
    id: "u3",
    name: "Design_Critique_Session.vtt",
    size: "124 KB",
    kind: "transcript",
    step: 4,
    status: "ready",
    meetingId: 1,
  },
];

export default function RecordingsPage() {
  const { showToast } = useToast();
  const [items, setItems] = useState<UploadItem[]>(INITIAL_UPLOADS);
  const [dragOver, setDragOver] = useState(false);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    const lower = file.name.toLowerCase();
    const isTranscript =
      lower.endsWith(".txt") || lower.endsWith(".vtt") || lower.endsWith(".json");
    const isMedia =
      lower.endsWith(".mp4") || lower.endsWith(".m4a") || lower.endsWith(".webm");

    if (!isTranscript && !isMedia) {
      showToast({
        type: "error",
        title: "Unsupported file type",
        description: "Accepted formats: mp4, m4a, webm, txt, vtt, json.",
      });
      return;
    }

    const sizeLabel =
      file.size >= 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.max(1, Math.round(file.size / 1024))} KB`;

    const tempId = `${Date.now()}`;
    setItems((prev) => [
      {
        id: tempId,
        name: file.name,
        size: sizeLabel,
        kind: isTranscript ? "transcript" : "media",
        step: isTranscript ? 3 : 2,
        status: "processing",
        eta: isTranscript ? "Generating summary..." : "Preview mode (audio STT soon)",
      },
      ...prev,
    ]);

    if (isTranscript) {
      try {
        const fd = new FormData();
        fd.append("file", file);
        const created = await api.uploadNewMeeting(fd);
        setItems((prev) =>
          prev.map((it) =>
            it.id === tempId
              ? { ...it, step: 4, status: "ready", eta: undefined, meetingId: created.id }
              : it
          )
        );
        showToast({ type: "success", title: `Imported "${created.title}"` });
      } catch (errObj) {
        setItems((prev) =>
          prev.map((it) =>
            it.id === tempId ? { ...it, status: "failed", eta: "Invalid format or >5MB" } : it
          )
        );
        showToast({
          type: "error",
          title: "Upload failed",
          description: errObj instanceof Error ? errObj.message : "Error",
        });
      }
    }
  };

  return (
    <AppShell title="Uploads">
      <div className="mx-auto max-w-4xl space-y-6">
        <PageHeader
          title="Uploads"
          subtitle="Drop recordings or transcripts to transcribe, summarize, and sync."
        />

        {/* Large Drag-and-Drop Dropzone */}
        <label
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            handleFiles(e.dataTransfer.files);
          }}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-all ${
            dragOver
              ? "border-[#7C5DFA] bg-[#7C5DFA]/10 shadow-[0_0_24px_rgba(124,93,250,0.2)]"
              : "border-[var(--ff-border)] bg-[var(--ff-section)]/60 hover:border-[#7C5DFA]/60"
          }`}
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#7C5DFA]/15 text-[#7C5DFA]">
            <UploadCloud className="h-6 w-6" />
          </div>
          <p className="mt-3 text-sm font-semibold text-[var(--ff-ink)]">
            Drag and drop a file here, or click to browse
          </p>
          <p className="mt-1 text-xs text-[var(--ff-muted)]">
            Accepted formats: <span className="font-mono">mp4, m4a, webm, txt, vtt, json</span> (transcripts up to 5 MB)
          </p>
          <input
            type="file"
            accept=".mp4,.m4a,.webm,.txt,.vtt,.json"
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
        </label>

        {/* Compact 4-Node Horizontal Stepper List */}
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.id} className="ff-card p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="ff-surface flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#7C5DFA]">
                    {item.kind === "media" ? (
                      <FileAudio className="h-4 w-4" />
                    ) : (
                      <FileText className="h-4 w-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[var(--ff-ink)]">
                      {item.name}
                    </p>
                    <p className="text-xs text-[var(--ff-muted)] tabular-nums">
                      {item.size} {item.eta ? `· ${item.eta}` : ""}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {item.status === "ready" && item.meetingId && (
                    <Link
                      href={`/meetings/${item.meetingId}`}
                      className="ff-btn-primary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
                    >
                      Open meeting
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  )}
                  {item.status === "failed" && (
                    <button
                      type="button"
                      onClick={() =>
                        setItems((prev) =>
                          prev.map((x) =>
                            x.id === item.id
                              ? { ...x, status: "processing", step: 2, eta: "Retrying..." }
                              : x
                          )
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-700"
                    >
                      <RefreshCw className="h-3 w-3" />
                      Retry
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label="Remove upload"
                    onClick={() => setItems((prev) => prev.filter((x) => x.id !== item.id))}
                    className="rounded-lg p-1.5 text-[var(--ff-muted)] hover:bg-rose-500/10 hover:text-rose-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* 4-Node Horizontal Stepper */}
              <div className="mt-4 flex items-center gap-2">
                {STEPS.map((label, idx) => {
                  const nodeNum = idx + 1;
                  const completed = item.step > nodeNum || item.status === "ready";
                  const active = item.step === nodeNum && item.status === "processing";
                  const failed = item.status === "failed" && item.step === nodeNum;
                  return (
                    <React.Fragment key={label}>
                      <div className="flex items-center gap-1.5">
                        {active ? (
                          <FredMascot size={20} />
                        ) : failed ? (
                          <AlertCircle className="h-4 w-4 text-rose-500" />
                        ) : (
                          <CheckCircle2
                            className={`h-4 w-4 ${
                              completed ? "text-[#7C5DFA]" : "text-slate-300 dark:text-white/20"
                            }`}
                          />
                        )}
                        <span
                          className={`text-xs font-medium ${
                            active || completed
                              ? "text-[var(--ff-ink)]"
                              : "text-[var(--ff-muted)]"
                          }`}
                        >
                          {label}
                        </span>
                      </div>
                      {idx < STEPS.length - 1 && (
                        <div className="h-[2px] flex-1 rounded-full bg-slate-200 dark:bg-white/10">
                          <div
                            className={`h-full rounded-full transition-all ${
                              completed ? "w-full bg-[#7C5DFA]" : active ? "w-1/2 bg-[#7C5DFA]/70" : "w-0"
                            }`}
                          />
                        </div>
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}

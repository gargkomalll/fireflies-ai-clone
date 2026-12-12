"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Disc3, Loader2, Sparkles, Upload } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { UploadTranscriptModal } from "@/components/meetings/UploadTranscriptModal";

const PIPELINE_STEPS = [
  { step: "1. Uploaded", desc: "Audio/transcript validated" },
  { step: "2. Transcribing", desc: "Speaker diarization" },
  { step: "3. Summarizing", desc: "Chapters & action items" },
  { step: "4. Ready", desc: "Synced in Library" },
];

const RECENT_UPLOADS = [
  { name: "Q4_Townhall_Recording.mp4", size: "42.8 MB", stage: "Summarizing", step: 3 },
  { name: "Customer_Discovery_Call_14.m4a", size: "18.4 MB", stage: "Transcribing", step: 2 },
  { name: "Design_Critique_Session.webm", size: "12.1 MB", stage: "Ready", step: 4 },
];

export default function RecordingsPage() {
  const router = useRouter();
  const [uploadOpen, setUploadOpen] = useState(false);

  return (
    <AppShell title="Uploads / Status">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="ff-hero-banner animate-fade-up flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#6C5CE7]/15 px-2.5 py-0.5 text-xs font-semibold text-[#6C5CE7] dark:bg-white/10 dark:text-[#C4B5FD]">
              <Sparkles className="h-3.5 w-3.5" />
              Live Speech-to-Text · Coming Soon
            </span>
            <h2 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
              Uploads &amp; AI Processing Pipeline
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Visual pipeline preview for media files. Upload .txt, .vtt, or .json right now for instant ingestion.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setUploadOpen(true)}
            className="ff-btn-primary inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold"
          >
            <Upload className="h-4 w-4" />
            Upload Transcript
          </button>
        </div>

        {/* 4-Step Pipeline Showcase */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4 animate-fade-up">
          {PIPELINE_STEPS.map((p, idx) => (
            <div key={p.step} className="ff-card p-4">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#6C5CE7]/15 text-xs font-bold text-[#6C5CE7] dark:text-[#A78BFA]">
                {idx + 1}
              </span>
              <h3 className="mt-2.5 text-sm font-semibold text-slate-900 dark:text-slate-50">
                {p.step.replace(/^\d+\.\s*/, "")}
              </h3>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">{p.desc}</p>
            </div>
          ))}
        </div>

        {/* Recent Uploads */}
        <div className="space-y-3 animate-fade-up">
          {RECENT_UPLOADS.map((item) => (
            <div key={item.name} className="ff-card p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <Disc3 className="h-4 w-4 text-[#6C5CE7]" />
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                    {item.name}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">{item.size}</span>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#6C5CE7]/15 px-2.5 py-0.5 text-xs font-medium text-[#6C5CE7] dark:text-[#C4B5FD]">
                  {item.step < 4 ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-3 w-3" />
                  )}
                  {item.stage}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
                {PIPELINE_STEPS.map((st, idx) => {
                  const done = idx + 1 <= item.step;
                  return (
                    <div
                      key={st.step}
                      className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 ${
                        done
                          ? "border-[#6C5CE7]/40 bg-[#6C5CE7]/10 font-medium text-[#6C5CE7] dark:text-[#C4B5FD]"
                          : "ff-surface text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      <span>{st.step}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      <UploadTranscriptModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onUploaded={(created) => router.push(`/meetings/${created.id}`)}
      />
    </AppShell>
  );
}

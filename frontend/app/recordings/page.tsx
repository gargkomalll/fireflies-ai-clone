"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle2, Disc3, Loader2, Sparkles, Upload } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";

const PIPELINE_ITEMS = [
  { name: "Q4_Townhall_Recording.mp4", size: "42.8 MB", stage: "Summarizing", step: 3 },
  { name: "Customer_Discovery_Call_14.m4a", size: "18.4 MB", stage: "Transcribing", step: 2 },
  { name: "Design_Critique_Session.webm", size: "12.1 MB", stage: "Uploaded", step: 1 },
];

export default function RecordingsPage() {
  return (
    <AppShell title="Uploads / Status">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="ff-glow-banner animate-fade-up flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#6C5CE7]/15 px-2.5 py-0.5 text-xs font-semibold text-[#6C5CE7] dark:text-[#A78BFA]">
              <Sparkles className="h-3.5 w-3.5" />
              Live Speech-to-Text · Coming Soon
            </span>
            <h2 className="mt-2 text-xl font-bold text-slate-900 dark:text-slate-50">
              Audio &amp; Video Processing Pipeline
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Pipeline preview for real-time media transcription. Use Upload Transcript on Meetings for instant .txt/.vtt/.json ingestion.
            </p>
          </div>
          <Link
            href="/meetings"
            className="ff-btn-primary inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold"
          >
            <Upload className="h-4 w-4" />
            Go to Meetings
          </Link>
        </div>

        <div className="space-y-3 animate-fade-up">
          {PIPELINE_ITEMS.map((item) => (
            <div key={item.name} className="ff-card p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <Disc3 className="h-4 w-4 text-[#6C5CE7]" />
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                    {item.name}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">{item.size}</span>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-300">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  {item.stage} (Preview)
                </span>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-2 text-xs sm:grid-cols-3">
                {["1. Uploaded", "2. Transcribing", "3. Summarizing"].map((label, idx) => {
                  const done = idx + 1 <= item.step;
                  return (
                    <div
                      key={label}
                      className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 ${
                        done
                          ? "border-[#6C5CE7]/40 bg-[#6C5CE7]/10 font-medium text-[#6C5CE7] dark:text-[#C4B5FD]"
                          : "ff-surface text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      <span>{label}</span>
                    </div>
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

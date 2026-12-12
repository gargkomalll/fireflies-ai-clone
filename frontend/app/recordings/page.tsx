"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle2, Disc3, Loader2, Sparkles, Upload } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";

const PIPELINE_ITEMS = [
  {
    name: "Q4_Townhall_Recording.mp4",
    size: "42.8 MB",
    stage: "Summarizing",
    step: 3,
  },
  {
    name: "Customer_Discovery_Call_14.m4a",
    size: "18.4 MB",
    stage: "Transcribing",
    step: 2,
  },
  {
    name: "Design_Critique_Session.webm",
    size: "12.1 MB",
    stage: "Uploaded",
    step: 1,
  },
];

export default function RecordingsPage() {
  return (
    <AppShell title="Recordings">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-200">
              <Sparkles className="h-3.5 w-3.5" />
              Real-Time STT Coming Soon
            </span>
            <h2 className="mt-2 text-xl font-bold text-slate-900 dark:text-slate-100">
              Audio &amp; Video Processing Pipeline
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Direct browser recording and media-to-transcript STT pipeline preview. Use Upload Transcript on Meetings for instant .txt/.vtt/.json ingestion.
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
          >
            <Upload className="h-4 w-4" />
            Upload Transcript
          </Link>
        </div>

        <div className="space-y-3">
          {PIPELINE_ITEMS.map((item) => (
            <div
              key={item.name}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <Disc3 className="h-4 w-4 text-brand-600" />
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {item.name}
                  </span>
                  <span className="text-xs text-slate-400">{item.size}</span>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  {item.stage} (Preview)
                </span>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                {["1. Uploaded", "2. Transcribing", "3. Summarizing"].map((label, idx) => {
                  const done = idx + 1 <= item.step;
                  return (
                    <div
                      key={label}
                      className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 ${
                        done
                          ? "border-brand-200 bg-brand-50/70 font-medium text-brand-700 dark:border-brand-500/40 dark:bg-brand-500/15 dark:text-brand-200"
                          : "border-slate-100 bg-slate-50 text-slate-400 dark:border-slate-800 dark:bg-slate-800/40"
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

"use client";

import React, { useState } from "react";
import { Plug, Sparkles } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useToast } from "@/hooks/useToast";

const INTEGRATIONS = [
  { name: "Zoom", category: "Video", desc: "Auto-join Zoom meetings with Fred Notetaker." },
  { name: "Google Meet", category: "Video", desc: "Record and transcribe Google Meet calls." },
  { name: "Microsoft Teams", category: "Video", desc: "Capture Teams calls and speaker labels." },
  { name: "Google Calendar", category: "Calendar", desc: "Sync upcoming events and auto-join rules." },
  { name: "Slack", category: "Collaboration", desc: "Post AI summaries and action items to channels." },
  { name: "Notion", category: "Collaboration", desc: "Sync meeting notes into Notion databases." },
  { name: "HubSpot", category: "CRM", desc: "Log call transcripts and tasks onto HubSpot deals." },
  { name: "Salesforce", category: "CRM", desc: "Push structured meeting notes to Salesforce CRM." },
  { name: "Linear", category: "Collaboration", desc: "Create Linear issues directly from meeting action items." },
];

const CATEGORIES = ["All", "Video", "Calendar", "Collaboration", "CRM"];

export default function IntegrationsPage() {
  const { showToast } = useToast();
  const [category, setCategory] = useState("All");

  const filtered =
    category === "All"
      ? INTEGRATIONS
      : INTEGRATIONS.filter((i) => i.category === category);

  return (
    <AppShell title="Integrations">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-200">
              <Sparkles className="h-3.5 w-3.5" />
              App Marketplace · Coming Soon
            </span>
            <h2 className="mt-2 text-xl font-bold text-slate-900 dark:text-slate-100">
              Connected Apps &amp; CRM Workflows
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Connect video conferencing, calendar, Slack, Notion, and CRM tools to automate post-meeting workflows.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                category === cat
                  ? "bg-brand-600 text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((app) => (
            <div
              key={app.name}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-200">
                    <Plug className="h-4 w-4" />
                  </div>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                    {app.category}
                  </span>
                </div>
                <h3 className="mt-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {app.name}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {app.desc}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  showToast({
                    type: "info",
                    title: `${app.name} Integration Coming Soon`,
                    description: "OAuth connectors are queued for Phase 2.",
                  })
                }
                className="mt-4 w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 text-xs font-semibold text-slate-700 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                Coming Soon
              </button>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}

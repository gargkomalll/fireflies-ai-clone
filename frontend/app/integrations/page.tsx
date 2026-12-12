"use client";

import React, { useState } from "react";
import { Calendar, Mail, MessageSquare, Sparkles, Users, Video, Zap } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useToast } from "@/hooks/useToast";

const INTEGRATIONS = [
  { name: "Zoom", category: "Meetings", desc: "Auto-join Zoom meetings with Fred Notetaker.", icon: Video, color: "#2D8CFF" },
  { name: "Google Meet", category: "Meetings", desc: "Record and transcribe Google Meet calls.", icon: Video, color: "#10B981" },
  { name: "Microsoft Teams", category: "Meetings", desc: "Capture Teams calls and speaker labels.", icon: Video, color: "#6264A7" },
  { name: "Gmail & Outlook", category: "Email", desc: "Sort your inbox and draft follow-up replies.", icon: Mail, color: "#EA4335" },
  { name: "Google Calendar", category: "Meetings", desc: "Sync upcoming events and auto-join rules.", icon: Calendar, color: "#3B82F6" },
  { name: "Slack", category: "Collaboration", desc: "Post AI summaries and action items to channels.", icon: MessageSquare, color: "#8B5CF6" },
  { name: "Notion", category: "Collaboration", desc: "Sync meeting notes into Notion databases.", icon: MessageSquare, color: "#64748B" },
  { name: "HubSpot", category: "CRM", desc: "Log call transcripts and tasks onto HubSpot deals.", icon: Users, color: "#F59E0B" },
  { name: "Salesforce", category: "CRM", desc: "Push structured meeting notes to Salesforce CRM.", icon: Users, color: "#0EA5E9" },
  { name: "Linear & Jira", category: "Project Management", desc: "Create Linear/Jira issues from action items.", icon: Zap, color: "#6C5CE7" },
  { name: "Ashby & Greenhouse", category: "ATS", desc: "Send interview notes and scorecards to your ATS.", icon: Users, color: "#10B981" },
];

const CATEGORIES = ["All", "Meetings", "Email", "Collaboration", "CRM", "Project Management", "ATS"];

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
        <div className="ff-glow-banner animate-fade-up p-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#6C5CE7]/15 px-2.5 py-0.5 text-xs font-semibold text-[#6C5CE7] dark:text-[#A78BFA]">
            <Sparkles className="h-3.5 w-3.5" />
            Works With The Tools You Already Use · Coming Soon
          </span>
          <h2 className="mt-2 text-xl font-bold text-slate-900 dark:text-slate-50">
            Connected Apps &amp; CRM Workflows
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Connect video conferencing, email, collaboration, CRM, project management, and ATS tools.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                category === cat
                  ? "bg-[#6C5CE7] text-white shadow-sm"
                  : "ff-card text-slate-700 hover:border-[#6C5CE7]/40 dark:text-slate-300"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 animate-fade-up">
          {filtered.map((app) => {
            const Icon = app.icon;
            return (
              <div
                key={app.name}
                className="ff-card flex flex-col justify-between p-5 hover:border-[#6C5CE7]/40"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div
                      className="ff-surface flex h-9 w-9 items-center justify-center rounded-lg"
                      style={{ color: app.color }}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="ff-surface rounded-full px-2.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                      {app.category}
                    </span>
                  </div>
                  <h3 className="mt-3 text-sm font-semibold text-slate-900 dark:text-slate-50">
                    {app.name}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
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
                  className="ff-surface mt-4 w-full rounded-lg py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#6C5CE7]/50 hover:text-[#6C5CE7] dark:text-slate-200 dark:hover:text-[#A78BFA]"
                >
                  Coming Soon
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}

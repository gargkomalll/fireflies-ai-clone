"use client";

import React, { useState } from "react";
import { Calendar, Mail, MessageSquare, Sparkles, Users, Video, Zap } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useToast } from "@/hooks/useToast";

const CATEGORY_CARDS = [
  {
    category: "Meetings",
    apps: "Zoom, Google Meet, Microsoft Teams",
    desc: "Notes and speaker labels from every video call automatically synced.",
    icon: Video,
    color: "#3B82F6",
  },
  {
    category: "Email",
    apps: "Gmail, Outlook",
    desc: "Connect your inbox so Fred drafts follow-ups and sorts action items.",
    icon: Mail,
    color: "#EA4335",
  },
  {
    category: "Collaboration",
    apps: "Slack, Notion",
    desc: "Bring Fireflies summaries and decisions into your daily workspace.",
    icon: MessageSquare,
    color: "#8B5CF6",
  },
  {
    category: "CRM",
    apps: "HubSpot, Salesforce",
    desc: "Sync sales call transcripts, deal notes, and next steps to 25+ CRMs.",
    icon: Users,
    color: "#F59E0B",
  },
  {
    category: "Project Management",
    apps: "Linear, Jira, Asana",
    desc: "Turn meeting action items into tracked engineering and product tickets.",
    icon: Zap,
    color: "#0EA5E9",
  },
  {
    category: "ATS",
    apps: "Ashby, Greenhouse, Gem",
    desc: "Send structured interview notes and scorecards directly to your ATS.",
    icon: Calendar,
    color: "#10B981",
  },
];

export default function IntegrationsPage() {
  const { showToast } = useToast();
  const [connected, setConnected] = useState<Record<string, boolean>>({});

  const toggleConnect = (category: string) => {
    setConnected((prev) => {
      const next = !prev[category];
      showToast({
        type: "info",
        title: `${category} ${next ? "Preview Connected" : "Disconnected"}`,
        description: "Live OAuth connectors are scheduled for Phase 2.",
      });
      return { ...prev, [category]: next };
    });
  };

  return (
    <AppShell title="Integrations">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="ff-hero-banner animate-fade-up">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#6C5CE7]/15 px-2.5 py-0.5 text-xs font-semibold text-[#6C5CE7] dark:bg-white/10 dark:text-[#C4B5FD]">
            <Sparkles className="h-3.5 w-3.5" />
            240+ Connected Apps · Coming Soon
          </span>
          <h2 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            Works With The Tools You Already Use
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Connect video conferencing, email, collaboration, CRM, project management, and ATS apps.
          </p>
        </div>

        {/* 3x2 Categorized Grid matching Landing Page */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 animate-fade-up">
          {CATEGORY_CARDS.map((item) => {
            const Icon = item.icon;
            const isConnected = Boolean(connected[item.category]);
            return (
              <div key={item.category} className="ff-card flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between">
                    <div
                      className="ff-surface flex h-10 w-10 items-center justify-center rounded-xl"
                      style={{ color: item.color }}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {item.apps}
                    </span>
                  </div>
                  <h3 className="mt-4 text-sm font-semibold text-slate-900 dark:text-slate-50">
                    {item.category}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {item.desc}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => toggleConnect(item.category)}
                  className={`mt-5 w-full rounded-lg py-2 text-xs font-semibold transition-all ${
                    isConnected
                      ? "ff-btn-primary"
                      : "ff-surface text-slate-800 hover:border-[#6C5CE7]/50 dark:text-slate-200"
                  }`}
                >
                  {isConnected ? "Connected (Preview)" : "Connect"}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}

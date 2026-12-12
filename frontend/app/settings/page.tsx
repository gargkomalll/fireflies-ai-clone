"use client";

import React, { useState } from "react";
import { Bell, Bot, Globe, ShieldCheck, Sparkles, User } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useToast } from "@/hooks/useToast";

export default function SettingsPage() {
  const { showToast } = useToast();
  const [botLanguage, setBotLanguage] = useState("English (US)");
  const [autoJoinRule, setAutoJoinRule] = useState("All calendar events with video links");
  const [emailRecap, setEmailRecap] = useState(true);
  const [slackDigest, setSlackDigest] = useState(false);

  const notifyPreview = (label: string) => {
    showToast({
      type: "info",
      title: `${label} (Coming Soon)`,
      description: "Workspace preferences are shown in preview mode.",
    });
  };

  return (
    <AppShell title="Settings">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="ff-card p-6 animate-fade-up">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#6C5CE7] text-sm font-bold text-white">
                KG
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
                  Komal Garg
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  komal@fireflies-clone.dev · Pro Workspace (Default Logged-In User)
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#6C5CE7]/15 px-2.5 py-1 text-xs font-semibold text-[#6C5CE7] dark:text-[#C4B5FD]">
              <User className="h-3.5 w-3.5" />
              Active Session
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 animate-fade-up">
          <div className="ff-card space-y-4 p-6">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-50">
                <Bot className="h-4 w-4 text-[#6C5CE7]" />
                Notetaker Preferences
              </h3>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                <Sparkles className="h-3 w-3" />
                Coming Soon
              </span>
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                <Globe className="h-3.5 w-3.5 text-slate-400" />
                Default Bot Language
              </label>
              <select
                value={botLanguage}
                onChange={(e) => {
                  setBotLanguage(e.target.value);
                  notifyPreview("Bot Language");
                }}
                className="ff-surface mt-1 w-full rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              >
                <option>English (US)</option>
                <option>English (UK)</option>
                <option>Spanish</option>
                <option>French</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Auto-Join Rules
              </label>
              <select
                value={autoJoinRule}
                onChange={(e) => {
                  setAutoJoinRule(e.target.value);
                  notifyPreview("Auto-Join Rules");
                }}
                className="ff-surface mt-1 w-full rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              >
                <option>All calendar events with video links</option>
                <option>Only meetings I host</option>
                <option>Only external client calls</option>
                <option>Manual invite only</option>
              </select>
            </div>
          </div>

          <div className="ff-card space-y-3 p-6">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-50">
                <Bell className="h-4 w-4 text-[#6C5CE7]" />
                Post-Meeting Notifications
              </h3>
              <span className="ff-surface rounded-full px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:text-slate-400">
                Coming Soon
              </span>
            </div>

            <label className="ff-surface flex cursor-pointer items-center justify-between rounded-xl p-3">
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  Email Summary Recap
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Send AI summary &amp; action items after each call
                </p>
              </div>
              <input
                type="checkbox"
                checked={emailRecap}
                onChange={(e) => {
                  setEmailRecap(e.target.checked);
                  notifyPreview("Email Recap");
                }}
                className="h-4 w-4 accent-[#6C5CE7]"
              />
            </label>

            <label className="ff-surface flex cursor-pointer items-center justify-between rounded-xl p-3">
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  Slack Channel Digest
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Post key decisions to linked #team channels
                </p>
              </div>
              <input
                type="checkbox"
                checked={slackDigest}
                onChange={(e) => {
                  setSlackDigest(e.target.checked);
                  notifyPreview("Slack Digest");
                }}
                className="h-4 w-4 accent-[#6C5CE7]"
              />
            </label>
          </div>
        </div>

        {/* Enterprise-Grade Security Banner */}
        <div
          className="rounded-2xl border border-emerald-500/25 p-6 text-slate-900 dark:text-white"
          style={{
            background:
              "radial-gradient(ellipse at top right, rgba(16, 185, 129, 0.16) 0%, transparent 65%)",
          }}
        >
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold">Enterprise-Grade Security &amp; Local Persistence</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                ISO 42001 · SOC 2 Type II · GDPR · HIPAA-ready controls. All workspace meetings, transcripts, and soundbites are stored in your local SQLite database with full cascade deletion.
              </p>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

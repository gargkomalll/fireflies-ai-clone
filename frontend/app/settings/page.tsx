"use client";

import React, { useState } from "react";
import { Bell, Bot, Globe, Sparkles, User } from "lucide-react";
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
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white">
                KG
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Komal Garg
                </h2>
                <p className="text-xs text-slate-500">
                  komal@fireflies-clone.dev · Pro Workspace (Default Logged-In User)
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-200">
              <User className="h-3.5 w-3.5" />
              Active Session
            </span>
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
              <Bot className="h-4 w-4 text-brand-600" />
              Notetaker &amp; Language Preferences
            </h3>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
              <Sparkles className="h-3 w-3" />
              Coming Soon
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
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
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option>All calendar events with video links</option>
                <option>Only meetings I host</option>
                <option>Only external client calls</option>
                <option>Manual invite only</option>
              </select>
            </div>
          </div>
        </div>

        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
              <Bell className="h-4 w-4 text-brand-600" />
              Post-Meeting Notifications
            </h3>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500 dark:bg-slate-800">
              Coming Soon
            </span>
          </div>

          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-100 p-3 dark:border-slate-800">
            <div>
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                Email Summary Recap
              </p>
              <p className="text-xs text-slate-500">Send AI summary &amp; action items after each call</p>
            </div>
            <input
              type="checkbox"
              checked={emailRecap}
              onChange={(e) => {
                setEmailRecap(e.target.checked);
                notifyPreview("Email Recap");
              }}
              className="h-4 w-4 accent-brand-600"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-100 p-3 dark:border-slate-800">
            <div>
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                Slack Channel Digest
              </p>
              <p className="text-xs text-slate-500">Post key decisions to linked #team channels</p>
            </div>
            <input
              type="checkbox"
              checked={slackDigest}
              onChange={(e) => {
                setSlackDigest(e.target.checked);
                notifyPreview("Slack Digest");
              }}
              className="h-4 w-4 accent-brand-600"
            />
          </label>
        </div>
      </div>
    </AppShell>
  );
}

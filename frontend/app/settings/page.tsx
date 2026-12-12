"use client";

import React, { useState } from "react";
import { Bell, Bot, Globe, ShieldCheck, Sparkles, User } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useToast } from "@/hooks/useToast";

export default function SettingsPage() {
  const { showToast } = useToast();
  const [botLanguage, setBotLanguage] = useState("English (US)");
  const [autoJoinRule, setAutoJoinRule] = useState("All calendar events with video links");
  const [summaryDefault, setSummaryDefault] = useState("Executive Brief");
  const [emailRecap, setEmailRecap] = useState(true);
  const [slackDigest, setSlackDigest] = useState(false);

  const notifyPreview = (label: string) => {
    showToast({
      type: "info",
      title: `${label} Updated`,
      description: "Workspace preferences are saved in preview mode.",
    });
  };

  return (
    <AppShell title="Settings">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="ff-hero-banner animate-fade-up flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#6C5CE7] to-[#4F46E5] text-sm font-bold text-white shadow-md">
              KG
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Komal Garg · Workspace Settings
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                komal@fireflies-clone.dev · Pro Workspace
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#6C5CE7]/15 px-3 py-1 text-xs font-semibold text-[#6C5CE7] dark:bg-white/10 dark:text-[#C4B5FD]">
            <User className="h-3.5 w-3.5" />
            Active Session
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 animate-fade-up">
          <div className="ff-card space-y-4 p-6">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-50">
              <Bot className="h-4 w-4 text-[#6C5CE7]" />
              Bot &amp; Summary Defaults
            </h3>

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

            <div>
              <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                <Sparkles className="h-3.5 w-3.5 text-[#6C5CE7]" />
                Default AI Summary Template
              </label>
              <select
                value={summaryDefault}
                onChange={(e) => {
                  setSummaryDefault(e.target.value);
                  notifyPreview("Summary Template");
                }}
                className="ff-surface mt-1 w-full rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              >
                <option>Executive Brief</option>
                <option>Sales / Discovery Notes</option>
                <option>Engineering Standup</option>
                <option>Bullet Action Digest</option>
              </select>
            </div>
          </div>

          <div className="ff-card space-y-3 p-6">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-50">
              <Bell className="h-4 w-4 text-[#6C5CE7]" />
              Post-Meeting Notifications
            </h3>

            <label className="ff-surface flex cursor-pointer items-center justify-between rounded-xl p-3.5">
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

            <label className="ff-surface flex cursor-pointer items-center justify-between rounded-xl p-3.5">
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

        {/* Enterprise-Grade Security Section matching Landing Page */}
        <div
          className="rounded-2xl border border-emerald-500/25 p-6 text-slate-900 dark:text-white"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(16, 185, 129, 0.18) 0%, transparent 72%)",
          }}
        >
          <div className="flex items-center gap-2 text-sm font-bold">
            <ShieldCheck className="h-5 w-5 text-emerald-500" />
            Enterprise-Grade Security &amp; Compliance
          </div>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              { title: "ISO 42001", desc: "International standard for governing and managing AI responsibly." },
              { title: "SOC 2 Type II", desc: "Strict controls for data security, privacy, and confidentiality." },
              { title: "GDPR & Data Privacy", desc: "Local SQLite persistence with immediate cascade deletion." },
            ].map((b) => (
              <div
                key={b.title}
                className="rounded-xl border border-emerald-500/20 bg-white/70 p-3.5 dark:bg-black/30"
              >
                <p className="text-xs font-semibold text-slate-900 dark:text-white">{b.title}</p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{b.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}

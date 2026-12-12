"use client";

import React, { useState } from "react";
import { Check, Copy, Shield, Sparkles, UserPlus, Users } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useToast } from "@/hooks/useToast";

const TEAM_MEMBERS = [
  { name: "Komal Garg", email: "komal@fireflies-clone.dev", role: "Admin", color: "#6366f1" },
  { name: "Aarav Mehta", email: "aarav@fireflies-clone.dev", role: "Admin", color: "#0ea5e9" },
  { name: "Priya Nair", email: "priya@fireflies-clone.dev", role: "Member", color: "#ec4899" },
  { name: "Marcus Vance", email: "marcus@fireflies-clone.dev", role: "Member", color: "#10b981" },
];

export default function TeamPage() {
  const { showToast } = useToast();
  const [inviteOpen, setInviteOpen] = useState(true);
  const [copied, setCopied] = useState(false);

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText("https://fireflies-clone.dev/invite/pro-workspace");
      setCopied(true);
      showToast({
        type: "info",
        title: "Team Collaboration Coming Soon",
        description: "Preview invite link copied to clipboard.",
      });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast({ type: "info", title: "Team Collaboration Coming Soon" });
    }
  };

  return (
    <AppShell title="Team">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-200">
              <Sparkles className="h-3.5 w-3.5" />
              Team Collaboration · Coming Soon
            </span>
            <h2 className="mt-2 text-xl font-bold text-slate-900 dark:text-slate-100">
              Workspace Members &amp; Access
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Manage workspace roles, permissions, and shared invite links.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              showToast({
                type: "info",
                title: "Team Invites Coming Soon",
                description: "Role-based member invitations are scheduled for Phase 2.",
              })
            }
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
          >
            <UserPlus className="h-4 w-4" />
            Invite Member
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
              <Users className="h-4 w-4 text-brand-600" />
              Shareable Workspace Invite Link
            </div>
            <button
              type="button"
              onClick={() => setInviteOpen((v) => !v)}
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                inviteOpen
                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                  : "bg-slate-100 text-slate-500 dark:bg-slate-800"
              }`}
            >
              Link Access: {inviteOpen ? "Enabled (Preview)" : "Disabled"}
            </button>
          </div>
          {inviteOpen && (
            <div className="mt-3 flex items-center gap-2">
              <input
                type="text"
                readOnly
                value="https://fireflies-clone.dev/invite/pro-workspace"
                className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              />
              <button
                type="button"
                onClick={handleCopyInvite}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
          )}
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          {TEAM_MEMBERS.map((member) => (
            <div
              key={member.email}
              className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5 last:border-b-0 dark:border-slate-800"
            >
              <div className="flex items-center gap-3">
                <div
                  className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold text-white"
                  style={{ backgroundColor: member.color }}
                >
                  {member.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {member.name}
                  </p>
                  <p className="text-xs text-slate-500">{member.email}</p>
                </div>
              </div>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  member.role === "Admin"
                    ? "bg-brand-50 text-brand-700 dark:bg-brand-500/20 dark:text-brand-200"
                    : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                }`}
              >
                <Shield className="h-3 w-3" />
                {member.role}
              </span>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}

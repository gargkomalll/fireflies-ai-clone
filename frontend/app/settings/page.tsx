"use client";

import React, { useState } from "react";
import { AlertTriangle, Bell, Bot, CreditCard, Shield, User } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/ui/PageHeader";
import { Toggle } from "@/components/ui/Toggle";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useToast } from "@/hooks/useToast";

type SettingsSection = "profile" | "bot" | "notifications" | "security" | "billing" | "danger";

const NAV_ITEMS: { id: SettingsSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "profile", label: "Profile", icon: User },
  { id: "bot", label: "Bot & Summaries", icon: Bot },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "security", label: "Data & Privacy", icon: Shield },
  { id: "billing", label: "Billing", icon: CreditCard },
  { id: "danger", label: "Danger zone", icon: AlertTriangle },
];

export default function SettingsPage() {
  const { showToast } = useToast();
  const [section, setSection] = useState<SettingsSection>("profile");
  const [dirty, setDirty] = useState(false);

  const [displayName, setDisplayName] = useState("Komal Garg");
  const [email, setEmail] = useState("komal@fireflies-clone.dev");
  const [botLanguage, setBotLanguage] = useState("English (US)");
  const [autoJoinRule, setAutoJoinRule] = useState("All calendar events with video links");
  const [summaryDefault, setSummaryDefault] = useState("Executive Brief");
  const [emailRecap, setEmailRecap] = useState(true);
  const [slackDigest, setSlackDigest] = useState(false);
  const [retentionDays, setRetentionDays] = useState("90");
  const [confirmReset, setConfirmReset] = useState(false);

  const markDirty = () => setDirty(true);

  const handleSave = () => {
    setDirty(false);
    showToast({ type: "success", title: "Settings saved" });
  };

  return (
    <AppShell title="Settings">
      <div className="mx-auto max-w-5xl space-y-6">
        <PageHeader
          title="Settings"
          subtitle="Configure your profile, Fred bot defaults, notifications, and data controls."
        />

        <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
          {/* Left Sub-nav */}
          <nav className="space-y-1 md:col-span-3">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${
                    active
                      ? "bg-[#7C5DFA]/12 text-[#7C5DFA] dark:text-[#C4B5FD]"
                      : "text-[var(--ff-muted)] hover:bg-[var(--ff-section)] hover:text-[var(--ff-ink)]"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right Panel */}
          <div className="space-y-4 md:col-span-9">
            {section === "profile" && (
              <div className="ff-card space-y-4 p-6">
                <h3 className="text-sm font-semibold text-[var(--ff-ink)]">Profile</h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-[var(--ff-muted)]">
                      Full name
                    </label>
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => {
                        setDisplayName(e.target.value);
                        markDirty();
                      }}
                      className="ff-surface mt-1 w-full rounded-lg px-3 py-2 text-sm text-[var(--ff-ink)]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--ff-muted)]">
                      Email address
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        markDirty();
                      }}
                      className="ff-surface mt-1 w-full rounded-lg px-3 py-2 text-sm text-[var(--ff-ink)]"
                    />
                  </div>
                </div>
              </div>
            )}

            {section === "bot" && (
              <div className="ff-card space-y-4 p-6">
                <h3 className="text-sm font-semibold text-[var(--ff-ink)]">
                  Bot &amp; Summary Defaults
                </h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-[var(--ff-muted)]">
                      Default Bot Language
                    </label>
                    <select
                      value={botLanguage}
                      onChange={(e) => {
                        setBotLanguage(e.target.value);
                        markDirty();
                      }}
                      className="ff-surface mt-1 w-full rounded-lg px-3 py-2 text-sm text-[var(--ff-ink)]"
                    >
                      <option>English (US)</option>
                      <option>English (UK)</option>
                      <option>Spanish</option>
                      <option>French</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[var(--ff-muted)]">
                      Auto-Join Rules
                    </label>
                    <select
                      value={autoJoinRule}
                      onChange={(e) => {
                        setAutoJoinRule(e.target.value);
                        markDirty();
                      }}
                      className="ff-surface mt-1 w-full rounded-lg px-3 py-2 text-sm text-[var(--ff-ink)]"
                    >
                      <option>All calendar events with video links</option>
                      <option>Only meetings I host</option>
                      <option>Only external client calls</option>
                      <option>Manual invite only</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-[var(--ff-muted)]">
                      Default AI Summary Lens
                    </label>
                    <select
                      value={summaryDefault}
                      onChange={(e) => {
                        setSummaryDefault(e.target.value);
                        markDirty();
                      }}
                      className="ff-surface mt-1 w-full rounded-lg px-3 py-2 text-sm text-[var(--ff-ink)]"
                    >
                      <option>Executive Brief</option>
                      <option>Sales / Discovery Notes</option>
                      <option>Engineering Standup</option>
                      <option>Bullet Action Digest</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {section === "notifications" && (
              <div className="ff-card divide-y divide-[var(--ff-border)] p-6">
                <div className="flex items-center justify-between pb-4">
                  <div>
                    <p className="text-sm font-medium text-[var(--ff-ink)]">
                      Email summary recap
                    </p>
                    <p className="text-xs text-[var(--ff-muted)]">
                      Receive AI summary and action items after each meeting
                    </p>
                  </div>
                  <Toggle
                    checked={emailRecap}
                    label="Email summary recap"
                    onChange={(v) => {
                      setEmailRecap(v);
                      markDirty();
                    }}
                  />
                </div>

                <div className="flex items-center justify-between pt-4">
                  <div>
                    <p className="text-sm font-medium text-[var(--ff-ink)]">
                      Slack channel digest
                    </p>
                    <p className="text-xs text-[var(--ff-muted)]">
                      Post key decisions to linked channels
                    </p>
                  </div>
                  <Toggle
                    checked={slackDigest}
                    label="Slack channel digest"
                    onChange={(v) => {
                      setSlackDigest(v);
                      markDirty();
                    }}
                  />
                </div>
              </div>
            )}

            {section === "security" && (
              <div className="ff-card space-y-4 p-6">
                <h3 className="text-sm font-semibold text-[var(--ff-ink)]">Data &amp; Privacy</h3>
                <div>
                  <label className="block text-xs font-medium text-[var(--ff-muted)]">
                    Transcript retention window
                  </label>
                  <select
                    value={retentionDays}
                    onChange={(e) => {
                      setRetentionDays(e.target.value);
                      markDirty();
                    }}
                    className="ff-surface mt-1 w-full max-w-xs rounded-lg px-3 py-2 text-sm text-[var(--ff-ink)]"
                  >
                    <option value="30">30 days</option>
                    <option value="90">90 days</option>
                    <option value="365">1 year</option>
                    <option value="forever">Keep until deleted</option>
                  </select>
                </div>
                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      showToast({
                        type: "info",
                        title: "Use Export .md / .txt inside any meeting",
                        description: "Per-meeting Markdown and plain-text exports are available in the header menu.",
                      })
                    }
                    className="ff-surface rounded-lg px-3.5 py-2 text-xs font-semibold text-[var(--ff-ink)]"
                  >
                    Export workspace data
                  </button>
                </div>
              </div>
            )}

            {section === "billing" && (
              <div className="ff-card space-y-3 p-6">
                <h3 className="text-sm font-semibold text-[var(--ff-ink)]">Billing &amp; Usage</h3>
                <p className="text-sm text-[var(--ff-muted)]">
                  Current plan: <strong className="text-[var(--ff-ink)]">Pro Workspace</strong> · 6.5 of 10 recording hours used this month.
                </p>
                <div className="h-2 w-full max-w-sm overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                  <div className="h-full w-[65%] rounded-full bg-[#7C5DFA]" />
                </div>
              </div>
            )}

            {section === "danger" && (
              <div className="ff-card border-rose-500/30 p-6">
                <h3 className="text-sm font-semibold text-rose-600 dark:text-rose-400">
                  Danger zone
                </h3>
                <p className="mt-1 text-xs text-[var(--ff-muted)]">
                  Deleting individual meetings permanently removes their transcripts, summaries, soundbites, and action items.
                </p>
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="mt-4 rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
                >
                  Delete my local preferences
                </button>
              </div>
            )}

            {dirty && (
              <div className="ff-card flex items-center justify-between border-[#7C5DFA]/40 px-4 py-3">
                <span className="text-xs font-medium text-[var(--ff-ink)]">
                  You have unsaved changes
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setDirty(false)}
                    className="rounded-lg px-3 py-1.5 text-xs text-[var(--ff-muted)] hover:bg-[var(--ff-section)]"
                  >
                    Discard
                  </button>
                  <button
                    type="button"
                    onClick={handleSave}
                    className="ff-btn-primary rounded-lg px-4 py-1.5 text-xs font-semibold"
                  >
                    Save changes
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={() => {
          window.localStorage.removeItem("fireflies-theme");
          setConfirmReset(false);
          showToast({ type: "success", title: "Local preferences cleared" });
        }}
        title="Reset local preferences"
        message="This clears your saved local theme and preference settings."
        confirmLabel="Reset"
      />
    </AppShell>
  );
}

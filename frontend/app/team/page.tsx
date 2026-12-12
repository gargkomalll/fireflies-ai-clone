"use client";

import React, { useState } from "react";
import { Check, Copy, MoreHorizontal, RefreshCw, UserPlus } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader, StatStrip } from "@/components/ui/PageHeader";
import { Toggle } from "@/components/ui/Toggle";
import { useToast } from "@/hooks/useToast";
import { getInitials } from "@/lib/format";

interface Member {
  id: number;
  name: string;
  email: string;
  role: "Admin" | "Member";
  lastActive: string;
  online: boolean;
  color: string;
}

const INITIAL_MEMBERS: Member[] = [
  { id: 1, name: "Komal Garg", email: "komal@fireflies-clone.dev", role: "Admin", lastActive: "Active now", online: true, color: "#7C5DFA" },
  { id: 2, name: "Aarav Mehta", email: "aarav@fireflies-clone.dev", role: "Admin", lastActive: "12m ago", online: true, color: "#0EA5E9" },
  { id: 3, name: "Priya Nair", email: "priya@fireflies-clone.dev", role: "Member", lastActive: "1h ago", online: false, color: "#EC4899" },
  { id: 4, name: "Marcus Vance", email: "marcus@fireflies-clone.dev", role: "Member", lastActive: "Today", online: false, color: "#10B981" },
];

export default function TeamPage() {
  const { showToast } = useToast();
  const [members, setMembers] = useState<Member[]>(INITIAL_MEMBERS);
  const [pendingInvites, setPendingInvites] = useState([
    { email: "elena@fireflies-clone.dev", role: "Member", sentAt: "2 days ago" },
  ]);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [linkEnabled, setLinkEnabled] = useState(true);
  const [tokenCode, setTokenCode] = useState("pro-84a2");
  const [copied, setCopied] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);

  const inviteUrl = `https://fireflies.app/join/${tokenCode}`;
  const adminCount = members.filter((m) => m.role === "Admin").length;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      showToast({ type: "success", title: "Invite link copied" });
      setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast({ type: "info", title: "Invite link copied" });
    }
  };

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    setPendingInvites((prev) => [
      { email: inviteEmail.trim(), role: "Member", sentAt: "Just now" },
      ...prev,
    ]);
    setInviteEmail("");
    setInviteOpen(false);
    showToast({ type: "success", title: "Invitation queued" });
  };

  return (
    <AppShell title="Team">
      <div className="mx-auto max-w-5xl space-y-6">
        <PageHeader
          title="Team"
          subtitle="Manage workspace members, roles, and shared invite access."
          action={
            <button
              type="button"
              onClick={() => setInviteOpen((v) => !v)}
              className="ff-btn-primary inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold"
            >
              <UserPlus className="h-4 w-4" />
              Invite member
            </button>
          }
        />

        {/* Inline Seat Strip + Usage Bar */}
        <div className="space-y-2">
          <StatStrip
            items={[
              { label: "seats used", value: `${members.length} of 4` },
              { label: "admins", value: adminCount },
              { label: "pending invites", value: pendingInvites.length },
            ]}
          />
          <div className="h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
            <div
              className="h-full rounded-full bg-[#7C5DFA]"
              style={{ width: `${Math.min(100, (members.length / 4) * 100)}%` }}
            />
          </div>
        </div>

        {inviteOpen && (
          <form onSubmit={handleInviteSubmit} className="ff-card flex flex-wrap items-center gap-2 p-4">
            <input
              type="email"
              required
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="teammate@company.com"
              className="ff-surface flex-1 rounded-lg px-3 py-2 text-sm text-[var(--ff-ink)] focus:border-[#7C5DFA] focus:outline-none"
            />
            <button type="submit" className="ff-btn-primary rounded-lg px-4 py-2 text-xs font-semibold">
              Send invite
            </button>
          </form>
        )}

        {/* Compact Invite Link Row */}
        <div className="ff-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Toggle
              checked={linkEnabled}
              onChange={setLinkEnabled}
              label="Toggle shareable invite link"
            />
            <div>
              <p className="text-sm font-medium text-[var(--ff-ink)]">Workspace invite link</p>
              <p className="font-mono text-xs text-[var(--ff-muted)]">
                {linkEnabled ? inviteUrl : "Link disabled"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!linkEnabled}
              onClick={handleCopy}
              className="ff-surface inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium disabled:opacity-45"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied" : "Copy"}
            </button>
            <button
              type="button"
              disabled={!linkEnabled}
              onClick={() => {
                setTokenCode(`pro-${Math.random().toString(36).slice(2, 6)}`);
                showToast({ type: "info", title: "Invite link regenerated" });
              }}
              className="ff-surface inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium disabled:opacity-45"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Regenerate
            </button>
          </div>
        </div>

        {/* Members Table */}
        <div className="ff-card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--ff-border)] bg-[var(--ff-section)]/60 text-[11px] font-semibold uppercase tracking-wider text-[var(--ff-muted)]">
              <tr>
                <th className="px-4 py-3">Member</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Last active</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ff-border)]">
              {members.map((m) => (
                <tr key={m.id} className="hover:bg-[var(--ff-section)]/40">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white"
                        style={{ backgroundColor: m.color }}
                      >
                        {getInitials(m.name)}
                      </div>
                      <div>
                        <p className="font-medium text-[var(--ff-ink)]">{m.name}</p>
                        <p className="text-xs text-[var(--ff-muted)]">{m.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      aria-label={`Role for ${m.name}`}
                      value={m.role}
                      onChange={(e) => {
                        const nextRole = e.target.value as "Admin" | "Member";
                        setMembers((prev) =>
                          prev.map((x) => (x.id === m.id ? { ...x, role: nextRole } : x))
                        );
                        showToast({ type: "success", title: `${m.name} is now ${nextRole}` });
                      }}
                      className="ff-surface rounded-md px-2 py-1 text-xs font-medium text-[var(--ff-ink)]"
                    >
                      <option value="Admin">Admin</option>
                      <option value="Member">Member</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-xs text-[var(--ff-muted)]">
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          m.online ? "bg-emerald-500" : "bg-slate-400"
                        }`}
                      />
                      {m.lastActive}
                    </span>
                  </td>
                  <td className="relative px-4 py-3 text-right">
                    <button
                      type="button"
                      aria-label={`Actions for ${m.name}`}
                      onClick={() => setOpenMenuId(openMenuId === m.id ? null : m.id)}
                      className="rounded-md p-1.5 text-[var(--ff-muted)] hover:bg-[var(--ff-section)]"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                    {openMenuId === m.id && (
                      <div className="ff-card absolute right-4 z-20 mt-1 w-40 py-1 text-left shadow-xl">
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuId(null);
                            setMembers((prev) =>
                              prev.map((x) =>
                                x.id === m.id
                                  ? { ...x, role: x.role === "Admin" ? "Member" : "Admin" }
                                  : x
                              )
                            );
                          }}
                          className="block w-full px-3 py-1.5 text-xs text-[var(--ff-ink)] hover:bg-[var(--ff-section)]"
                        >
                          Switch role
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuId(null);
                            setMembers((prev) => prev.filter((x) => x.id !== m.id));
                            showToast({ type: "info", title: `Removed ${m.name}` });
                          }}
                          className="block w-full px-3 py-1.5 text-xs text-rose-500 hover:bg-rose-500/10"
                        >
                          Remove member
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pending Invites */}
        {pendingInvites.length > 0 && (
          <section className="space-y-2.5">
            <h3 className="ff-label-caps">Pending invites ({pendingInvites.length})</h3>
            <div className="ff-card divide-y divide-[var(--ff-border)]">
              {pendingInvites.map((inv) => (
                <div key={inv.email} className="flex items-center justify-between px-4 py-3 text-xs">
                  <div>
                    <span className="font-medium text-[var(--ff-ink)]">{inv.email}</span>
                    <span className="ml-2 text-[var(--ff-muted)]">· Sent {inv.sentAt}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setPendingInvites((prev) => prev.filter((x) => x.email !== inv.email));
                      showToast({ type: "info", title: "Invite revoked" });
                    }}
                    className="font-medium text-rose-500 hover:underline"
                  >
                    Revoke
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </AppShell>
  );
}

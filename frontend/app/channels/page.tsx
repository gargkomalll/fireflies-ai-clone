"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Hash, Plus, Star } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/ui/PageHeader";
import { SearchBar } from "@/components/ui/SearchBar";
import { AvatarStack } from "@/components/ui/AvatarStack";
import { EmptyState } from "@/components/ui/EmptyState";
import { useToast } from "@/hooks/useToast";

interface ChannelItem {
  id: string;
  name: string;
  count: number;
  lastActive: string;
  pinned: boolean;
  sparkline: number[];
  latestDecision: string;
  members: { name: string; avatar_color: string }[];
}

const INITIAL_CHANNELS: ChannelItem[] = [
  {
    id: "sales",
    name: "#sales-calls",
    count: 14,
    lastActive: "2h ago",
    pinned: true,
    sparkline: [3, 5, 4, 7, 6, 8, 5],
    latestDecision: "Approved 20% 12-month referral share for Northstar Advisory on 15+ seat contracts.",
    members: [
      { name: "Liam O'Connor", avatar_color: "#EF4444" },
      { name: "Elena Rostova", avatar_color: "#F59E0B" },
      { name: "Sofia Alvarez", avatar_color: "#14B8A6" },
    ],
  },
  {
    id: "product",
    name: "#product-sync",
    count: 12,
    lastActive: "Yesterday",
    pinned: true,
    sparkline: [2, 4, 6, 5, 8, 7, 9],
    latestDecision: "Keep an upload-first onboarding path alongside calendar sync to lift day-one activation.",
    members: [
      { name: "Komal Garg", avatar_color: "#7C5DFA" },
      { name: "Priya Nair", avatar_color: "#EC4899" },
      { name: "Aarav Mehta", avatar_color: "#0EA5E9" },
      { name: "Marcus Vance", avatar_color: "#10B981" },
    ],
  },
  {
    id: "eng",
    name: "#engineering",
    count: 9,
    lastActive: "3d ago",
    pinned: false,
    sparkline: [4, 3, 5, 4, 6, 5, 7],
    latestDecision: "Lock Sprint 24 scope at 32 story points with workspace search as P0.",
    members: [
      { name: "Aarav Mehta", avatar_color: "#0EA5E9" },
      { name: "Marcus Vance", avatar_color: "#10B981" },
      { name: "Daniel Kim", avatar_color: "#8B5CF6" },
    ],
  },
  {
    id: "customer",
    name: "#customer-onboarding",
    count: 11,
    lastActive: "5d ago",
    pinned: false,
    sparkline: [1, 3, 2, 4, 5, 6, 4],
    latestDecision: "Schedule 30-minute team lead workshop for Apex Logistics next Tuesday.",
    members: [
      { name: "Sofia Alvarez", avatar_color: "#14B8A6" },
      { name: "Daniel Kim", avatar_color: "#8B5CF6" },
    ],
  },
];

export default function ChannelsPage() {
  const { showToast } = useToast();
  const [channels, setChannels] = useState<ChannelItem[]>(INITIAL_CHANNELS);
  const [query, setQuery] = useState("");
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? channels.filter(
          (c) =>
            c.name.toLowerCase().includes(q) ||
            c.latestDecision.toLowerCase().includes(q)
        )
      : channels;
    return [...list].sort((a, b) => Number(b.pinned) - Number(a.pinned));
  }, [channels, query]);

  const handleAddChannel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const formatted = newName.trim().startsWith("#") ? newName.trim() : `#${newName.trim()}`;
    setChannels((prev) => [
      {
        id: `${Date.now()}`,
        name: formatted.toLowerCase().replace(/\s+/g, "-"),
        count: 0,
        lastActive: "Just now",
        pinned: false,
        sparkline: [1, 1, 2, 1, 2, 3, 2],
        latestDecision: "Channel created. New meetings matching this topic will appear here.",
        members: [{ name: "Komal Garg", avatar_color: "#7C5DFA" }],
      },
      ...prev,
    ]);
    setNewName("");
    setAdding(false);
    showToast({ type: "success", title: `Created ${formatted}` });
  };

  return (
    <AppShell title="Channels">
      <div className="mx-auto max-w-5xl space-y-5">
        <PageHeader
          title="Channels"
          subtitle="Topic feeds that group related meetings, decisions, and team updates."
          action={
            <button
              type="button"
              onClick={() => setAdding((v) => !v)}
              className="ff-btn-primary inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold"
            >
              <Plus className="h-4 w-4" />
              New channel
            </button>
          }
        />

        {adding && (
          <form onSubmit={handleAddChannel} className="ff-card flex flex-wrap items-center gap-2 p-4">
            <input
              type="text"
              autoFocus
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="#design-critiques"
              className="ff-surface flex-1 rounded-lg px-3 py-2 text-sm text-[var(--ff-ink)] focus:border-[#7C5DFA] focus:outline-none"
            />
            <button type="submit" className="ff-btn-primary rounded-lg px-4 py-2 text-xs font-semibold">
              Create
            </button>
          </form>
        )}

        <SearchBar
          value={query}
          onChange={setQuery}
          placeholder="Search channels or latest decisions..."
        />

        {filtered.length === 0 ? (
          <EmptyState
            title="No channels match"
            description="Try a different channel name or create a new channel above."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {filtered.map((ch) => {
              const maxVal = Math.max(...ch.sparkline, 1);
              return (
                <div key={ch.id} className="ff-card flex flex-col justify-between p-5 hover:border-[#7C5DFA]/45">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <Link
                        href="/meetings"
                        className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--ff-ink)] hover:text-[#7C5DFA]"
                      >
                        <Hash className="h-4 w-4 text-[#7C5DFA]" />
                        {ch.name.replace("#", "")}
                      </Link>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-[var(--ff-muted)] tabular-nums">
                          {ch.count} meetings · {ch.lastActive}
                        </span>
                        <button
                          type="button"
                          aria-label={ch.pinned ? "Unpin channel" : "Pin channel"}
                          onClick={() =>
                            setChannels((prev) =>
                              prev.map((item) =>
                                item.id === ch.id ? { ...item, pinned: !item.pinned } : item
                              )
                            )
                          }
                          className="rounded p-1 hover:bg-[var(--ff-section)]"
                        >
                          <Star
                            className={`h-3.5 w-3.5 ${
                              ch.pinned
                                ? "fill-amber-400 text-amber-400"
                                : "text-[var(--ff-muted)]"
                            }`}
                          />
                        </button>
                      </div>
                    </div>

                    {/* Quoted Latest Decision */}
                    <blockquote className="mt-3 border-l-2 border-[#7C5DFA]/50 pl-3 text-xs leading-relaxed text-[var(--ff-muted)]">
                      <span className="font-semibold text-[var(--ff-ink)]">Latest: </span>
                      &ldquo;{ch.latestDecision}&rdquo;
                    </blockquote>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[var(--ff-border)] pt-3">
                    <AvatarStack items={ch.members} max={4} />
                    {/* 7-day activity sparkline */}
                    <div className="flex h-5 items-end gap-1" title="7-day activity">
                      {ch.sparkline.map((v, idx) => (
                        <span
                          key={idx}
                          className="w-1.5 rounded-full bg-[#7C5DFA]/60"
                          style={{ height: `${Math.max(20, Math.round((v / maxVal) * 100))}%` }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}

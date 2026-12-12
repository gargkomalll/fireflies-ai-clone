"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarClock,
  Disc3,
  FolderKanban,
  Hash,
  LayoutGrid,
  Plug,
  Search,
  Settings,
  Users,
  X,
} from "lucide-react";
import { FirefliesLogoMark } from "@/components/landing/FredMascot";

interface SidebarProps {
  open: boolean;
  onClose: () => void;
  onOpenGlobalSearch: () => void;
}

const NAV_GROUPS = [
  {
    label: "Workspace",
    items: [
      { href: "/meetings", label: "Meetings", icon: LayoutGrid },
      { href: "/upcoming", label: "Upcoming", icon: CalendarClock },
      { href: "/recordings", label: "Uploads", icon: Disc3 },
    ],
  },
  {
    label: "Library",
    items: [
      { href: "/playlists", label: "Soundbites", icon: FolderKanban },
      { href: "/channels", label: "Channels", icon: Hash },
      { href: "/search", label: "Search", icon: Search },
    ],
  },
  {
    label: "Manage",
    items: [
      { href: "/integrations", label: "Integrations", icon: Plug },
      { href: "/team", label: "Team", icon: Users },
      { href: "/settings", label: "Settings", icon: Settings },
    ],
  },
];

export function Sidebar({ open, onClose, onOpenGlobalSearch }: SidebarProps) {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/meetings") return pathname.startsWith("/meetings");
    if (href === "/recordings") return pathname.startsWith("/recordings") || pathname.startsWith("/uploads");
    if (href === "/playlists") return pathname.startsWith("/playlists") || pathname.startsWith("/soundbites");
    return pathname.startsWith(href);
  };

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-[#0B0B1E]/60 backdrop-blur-[1px] lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-screen w-64 shrink-0 flex-col border-r border-white/[0.08] bg-[#0B0B1E] text-white transition-transform duration-200 lg:sticky lg:top-0 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo -> Home (Landing) */}
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-white/[0.08] px-4">
          <Link
            href="/"
            onClick={onClose}
            title="Go to Home"
            className="flex items-center gap-2.5 rounded-md focus-visible:ring-[#7C5DFA]"
          >
            <FirefliesLogoMark className="h-6 w-6" />
            <div className="leading-tight">
              <span className="text-[15px] font-bold tracking-tight text-white">
                fireflies
              </span>
              <span className="ml-0.5 text-[11px] font-semibold text-[#BDB4FE]">
                .ai
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-1 text-slate-300 hover:bg-white/10 lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Quick Search trigger */}
        <div className="shrink-0 px-3 pt-3">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenGlobalSearch();
            }}
            className="flex w-full items-center justify-between rounded-lg border border-white/[0.09] bg-white/[0.04] px-3 py-1.5 text-xs text-slate-300 transition-colors hover:border-[#7C5DFA]/50 hover:bg-white/[0.08]"
          >
            <span className="flex items-center gap-2">
              <Search className="h-3.5 w-3.5 text-[#BDB4FE]" />
              Quick Search
            </span>
            <kbd className="rounded bg-black/40 px-1.5 py-0.5 text-[10px] font-medium text-slate-300 ring-1 ring-white/10">
              ⌘K
            </kbd>
          </button>
        </div>

        {/* Grouped Navigation */}
        <nav className="custom-scrollbar min-h-0 flex-1 space-y-5 overflow-y-auto px-3 py-4">
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {group.label}
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onClose}
                      className={`group relative flex items-center gap-2.5 rounded-lg border-l-2 px-3 py-2 text-sm font-medium transition-all duration-150 ${
                        active
                          ? "border-l-[#7C5DFA] bg-[#7C5DFA]/15 text-white shadow-[inset_0_0_18px_rgba(124,93,250,0.14)]"
                          : "border-l-transparent text-slate-300 hover:bg-white/[0.05] hover:text-white"
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          active
                            ? "text-[#BDB4FE]"
                            : "text-slate-400 group-hover:text-white"
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Sticky Footer: Fred Status + Usage Meter + Profile */}
        <div className="shrink-0 space-y-2.5 border-t border-white/[0.08] bg-[#0B0B1E] p-3">
          <div className="flex items-center justify-between rounded-lg bg-white/[0.04] px-2.5 py-1.5 text-[11px]">
            <span className="flex items-center gap-2 text-slate-200">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Fred is idle
            </span>
            <span className="text-slate-400">Ready</span>
          </div>

          <div className="px-1">
            <div className="flex items-center justify-between text-[11px] text-slate-400 tabular-nums">
              <span>Monthly usage</span>
              <span className="text-slate-200">6.5 / 10 hrs</span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-[65%] rounded-full bg-gradient-to-r from-[#7C5DFA] to-[#BDB4FE]" />
            </div>
          </div>

          <Link
            href="/settings"
            onClick={onClose}
            className="flex items-center gap-2.5 rounded-lg bg-white/[0.05] px-2.5 py-2 transition-colors hover:bg-white/[0.09]"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#7C5DFA] text-xs font-semibold text-white">
              KG
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-white">
                Komal Garg
              </p>
              <p className="truncate text-[11px] text-slate-400">
                Pro Workspace
              </p>
            </div>
          </Link>
        </div>
      </aside>
    </>
  );
}

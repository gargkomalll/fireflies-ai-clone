"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarClock,
  Disc3,
  FolderKanban,
  Hash,
  Home,
  Plug,
  Search,
  Settings,
  Sparkles,
  Users,
  X,
} from "lucide-react";

interface SidebarProps {
  open: boolean;
  onClose: () => void;
  onOpenGlobalSearch: () => void;
}

const NAV_ITEMS = [
  { href: "/meetings", label: "Home / Meetings", icon: Home, badge: "Live" },
  { href: "/upcoming", label: "Upcoming", icon: CalendarClock },
  { href: "/recordings", label: "Uploads / Status", icon: Disc3 },
  { href: "/playlists", label: "Soundbites & Playlists", icon: FolderKanban },
  { href: "/channels", label: "Channels", icon: Hash },
  { href: "/search", label: "Search", icon: Search },
  { href: "/integrations", label: "Integrations", icon: Plug },
  { href: "/team", label: "Team", icon: Users },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar({ open, onClose, onOpenGlobalSearch }: SidebarProps) {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/meetings") {
      return pathname.startsWith("/meetings");
    }
    return pathname.startsWith(href);
  };

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-[1px] lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white/95 backdrop-blur-xl transition-transform duration-200 dark:border-white/[0.08] dark:bg-[#0A0A0C]/95 lg:static lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-100 px-4 dark:border-white/[0.08]">
          <Link href="/meetings" onClick={onClose} className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#6c5ce7] to-[#8b5cf6] text-white shadow-[0_0_16px_rgba(108,92,231,0.5)]">
              <Sparkles className="h-4 w-4" />
            </div>
            <div className="leading-tight">
              <span className="text-[15px] font-bold tracking-tight text-slate-900 dark:text-white">
                fireflies
              </span>
              <span className="ml-0.5 text-[11px] font-semibold text-brand-600 dark:text-brand-200">
                .ai
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 lg:hidden dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-3 pt-3">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenGlobalSearch();
            }}
            className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-500 transition-colors hover:border-brand-200 hover:bg-white dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400"
          >
            <span className="flex items-center gap-2">
              <Search className="h-3.5 w-3.5 text-slate-400" />
              Quick Search
            </span>
            <kbd className="rounded bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-400 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-700">
              ⌘K
            </kbd>
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`group flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-200"
                    : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon
                    className={`h-4 w-4 ${
                      active
                        ? "text-brand-600 dark:text-brand-200"
                        : "text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300"
                    }`}
                  />
                  {item.label}
                </span>
                {item.badge && (
                  <span className="rounded-full bg-brand-100 px-2 py-0.5 text-[10px] font-semibold text-brand-700 dark:bg-brand-500/20 dark:text-brand-200">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-slate-100 p-3 dark:border-white/[0.08]">
          <Link
            href="/"
            onClick={onClose}
            className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-brand-400 hover:text-brand-600 dark:border-white/[0.08] dark:bg-[#121216] dark:text-slate-300 dark:hover:text-white"
          >
            <span>← Marketing Home</span>
            <span className="text-[10px] text-brand-400">fireflies.ai</span>
          </Link>
          <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 px-2.5 py-2 dark:bg-[#121216]">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-600 text-xs font-semibold text-white">
              KG
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                Komal Garg
              </p>
              <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                Pro Workspace
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

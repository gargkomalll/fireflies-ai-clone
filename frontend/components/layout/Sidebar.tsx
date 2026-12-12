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

const NAV_ITEMS = [
  { href: "/", label: "Home / Landing", icon: Home },
  { href: "/meetings", label: "Meetings", icon: LayoutGrid },
  { href: "/upcoming", label: "Upcoming", icon: CalendarClock },
  { href: "/recordings", label: "Uploads / Status", icon: Disc3 },
  { href: "/playlists", label: "Soundbites & Playlists", icon: FolderKanban },
  { href: "/channels", label: "Channels", icon: Hash },
  { href: "/search", label: "Global Search", icon: Search },
  { href: "/integrations", label: "Integrations", icon: Plug },
  { href: "/team", label: "Team", icon: Users },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar({ open, onClose, onOpenGlobalSearch }: SidebarProps) {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href === "/meetings") return pathname.startsWith("/meetings");
    return pathname.startsWith(href);
  };

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-[1px] lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white/95 backdrop-blur-xl transition-transform duration-200 dark:border-white/[0.08] dark:bg-[#0A0A0C]/95 lg:static lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4 dark:border-white/[0.08]">
          <Link href="/" onClick={onClose} className="flex items-center gap-2.5">
            <FirefliesLogoMark className="h-6 w-6" />
            <div className="leading-tight">
              <span className="text-[15px] font-bold tracking-tight text-slate-900 dark:text-slate-50">
                fireflies
              </span>
              <span className="ml-0.5 text-[11px] font-semibold text-[#6C5CE7]">
                .ai
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 lg:hidden dark:text-slate-400 dark:hover:bg-white/[0.06]"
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
            className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-[#F1F3F9] px-3 py-2 text-xs text-slate-600 transition-colors hover:border-[#6C5CE7]/50 hover:bg-white dark:border-white/[0.09] dark:bg-[#181822] dark:text-slate-300 dark:hover:bg-[#1e1e2b]"
          >
            <span className="flex items-center gap-2">
              <Search className="h-3.5 w-3.5 text-[#6C5CE7]" />
              Quick Search
            </span>
            <kbd className="rounded bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-500 ring-1 ring-slate-200 dark:bg-[#0A0A0C] dark:text-slate-400 dark:ring-white/10">
              ⌘K
            </kbd>
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4 custom-scrollbar">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`group flex items-center gap-2.5 rounded-xl border px-3 py-2 text-sm font-medium transition-all ${
                  active
                    ? "border-[#6C5CE7]/25 bg-[#6C5CE7]/10 text-[#6C5CE7] dark:border-[#6C5CE7]/30 dark:bg-[#6C5CE7]/15 dark:text-[#A78BFA]"
                    : "border-transparent text-slate-700 hover:bg-[#F1F3F9] hover:text-slate-900 dark:text-slate-300 dark:hover:bg-[#181822] dark:hover:text-white"
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    active
                      ? "text-[#6C5CE7] dark:text-[#A78BFA]"
                      : "text-slate-500 group-hover:text-[#6C5CE7] dark:text-slate-400"
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-3 dark:border-white/[0.08]">
          <div className="flex items-center gap-2.5 rounded-xl bg-[#F1F3F9] px-2.5 py-2 dark:bg-[#121218]">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#6C5CE7] to-[#4F46E5] text-xs font-semibold text-white">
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

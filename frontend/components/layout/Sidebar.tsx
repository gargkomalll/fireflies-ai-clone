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
      {/* Deep midnight-navy left rail (#0E1532) in light mode, deeper #070911 in dark mode */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-white/[0.08] bg-[#0E1532] text-white transition-transform duration-200 dark:border-white/[0.07] dark:bg-[#070911] lg:static lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/[0.08] px-4">
          <Link href="/" onClick={onClose} className="flex items-center gap-2.5">
            <FirefliesLogoMark className="h-6 w-6" />
            <div className="leading-tight">
              <span className="text-[15px] font-bold tracking-tight text-white">
                fireflies
              </span>
              <span className="ml-0.5 text-[11px] font-semibold text-[#C4B5FD]">
                .ai
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-1 text-[#C7D2FE] hover:bg-white/10 lg:hidden"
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
            className="flex w-full items-center justify-between rounded-lg border border-white/[0.1] bg-white/[0.06] px-3 py-2 text-xs text-[#C7D2FE] transition-colors hover:border-[#7C5DFA]/60 hover:bg-white/[0.1]"
          >
            <span className="flex items-center gap-2">
              <Search className="h-3.5 w-3.5 text-[#C4B5FD]" />
              Quick Search
            </span>
            <kbd className="rounded bg-black/30 px-1.5 py-0.5 text-[10px] font-medium text-[#C7D2FE] ring-1 ring-white/15">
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
                className={`group flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-all ${
                  active
                    ? "bg-[#7C5DFA] text-white shadow-[0_4px_16px_rgba(124,93,250,0.4)]"
                    : "text-[#C7D2FE] hover:bg-white/[0.07] hover:text-white"
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    active ? "text-white" : "text-[#A5B4FC] group-hover:text-white"
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/[0.08] p-3">
          <div className="flex items-center gap-2.5 rounded-xl bg-white/[0.06] px-2.5 py-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#7C5DFA] text-xs font-semibold text-white">
              KG
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-white">
                Komal Garg
              </p>
              <p className="truncate text-[11px] text-[#C7D2FE]">
                Pro Workspace
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

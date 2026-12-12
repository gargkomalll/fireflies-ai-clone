"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Bell,
  Bot,
  ChevronDown,
  ChevronRight,
  FilePlus2,
  HelpCircle,
  Menu,
  Moon,
  Plus,
  Search,
  Settings,
  Sun,
  Upload,
} from "lucide-react";
import { useTheme } from "@/hooks/useTheme";

interface HeaderProps {
  title: string;
  onOpenSidebar: () => void;
  onOpenGlobalSearch: () => void;
  onOpenLiveModal: () => void;
  onOpenUploadModal: () => void;
  onOpenNewManual: () => void;
}

export function Header({
  title,
  onOpenSidebar,
  onOpenGlobalSearch,
  onOpenLiveModal,
  onOpenUploadModal,
  onOpenNewManual,
}: HeaderProps) {
  const { theme, toggleTheme } = useTheme();
  const [newMenuOpen, setNewMenuOpen] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setNewMenuOpen(false);
      }
    };
    window.addEventListener("mousedown", onOutside);
    return () => window.removeEventListener("mousedown", onOutside);
  }, []);

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between border-b border-[var(--ff-border)] bg-[var(--ff-raised)]/95 px-4 backdrop-blur sm:px-6">
      {/* Breadcrumb */}
      <div className="flex min-w-0 items-center gap-2.5">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
          className="rounded-lg p-1.5 text-[var(--ff-muted)] hover:bg-[var(--ff-section)] lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm">
          <Link
            href="/meetings"
            className="hidden sm:inline text-[var(--ff-muted)] hover:text-[var(--ff-ink)]"
          >
            Workspace
          </Link>
          <ChevronRight className="hidden sm:inline h-3.5 w-3.5 text-[var(--ff-muted)]" />
          <span className="truncate font-semibold text-[var(--ff-ink)]">{title}</span>
        </nav>
      </div>

      {/* Global Search + Single + New Dropdown + Controls */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={onOpenGlobalSearch}
          className="hidden md:flex items-center gap-2 rounded-lg border border-[var(--ff-border)] bg-[var(--ff-section)] px-3 py-1.5 text-xs text-[var(--ff-muted)] transition-colors hover:border-[#7C5DFA]/50 hover:text-[var(--ff-ink)]"
        >
          <Search className="h-3.5 w-3.5 text-[#7C5DFA]" />
          <span>Search meetings, quotes, tasks...</span>
          <kbd className="ml-2 rounded bg-[var(--ff-raised)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--ff-muted)] ring-1 ring-[var(--ff-border)]">
            ⌘K
          </kbd>
        </button>

        <button
          type="button"
          onClick={onOpenGlobalSearch}
          aria-label="Search meetings"
          className="rounded-lg p-2 text-[var(--ff-muted)] hover:bg-[var(--ff-section)] md:hidden"
        >
          <Search className="h-4 w-4" />
        </button>

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setNewMenuOpen((v) => !v)}
            className="ff-btn-primary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New</span>
            <ChevronDown className="h-3 w-3 opacity-80" />
          </button>

          {newMenuOpen && (
            <div className="ff-card absolute right-0 mt-2 w-56 py-1.5 shadow-xl">
              <button
                type="button"
                onClick={() => {
                  setNewMenuOpen(false);
                  onOpenUploadModal();
                }}
                className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-[var(--ff-ink)] hover:bg-[var(--ff-section)]"
              >
                <Upload className="h-3.5 w-3.5 text-[#7C5DFA]" />
                Upload transcript (.txt/.vtt/.json)
              </button>
              <button
                type="button"
                onClick={() => {
                  setNewMenuOpen(false);
                  onOpenNewManual();
                }}
                className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-[var(--ff-ink)] hover:bg-[var(--ff-section)]"
              >
                <FilePlus2 className="h-3.5 w-3.5 text-[#7C5DFA]" />
                Create manual meeting
              </button>
              <button
                type="button"
                onClick={() => {
                  setNewMenuOpen(false);
                  onOpenLiveModal();
                }}
                className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-[var(--ff-ink)] hover:bg-[var(--ff-section)]"
              >
                <Bot className="h-3.5 w-3.5 text-[#7C5DFA]" />
                Add Fred to a live meeting
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle dark mode"
          title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          className="rounded-lg p-2 text-[var(--ff-muted)] hover:bg-[var(--ff-section)] hover:text-[var(--ff-ink)]"
        >
          {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setShowNotifications((v) => !v);
              setShowHelp(false);
            }}
            aria-label="Notifications"
            className="relative rounded-lg p-2 text-[var(--ff-muted)] hover:bg-[var(--ff-section)]"
          >
            <Bell className="h-4 w-4" />
            <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#7C5DFA]" />
          </button>
          {showNotifications && (
            <div className="ff-card absolute right-0 mt-2 w-72 p-3 shadow-xl">
              <p className="text-xs font-semibold text-[var(--ff-ink)]">Activity</p>
              <div className="mt-2 space-y-2 text-xs text-[var(--ff-muted)]">
                <div className="ff-section p-2.5">
                  8 meetings synced with interactive transcripts &amp; AI summaries.
                </div>
                <div className="ff-section p-2.5">
                  Tip: Press ⌘K anywhere to search across transcripts and action items.
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setShowHelp((v) => !v);
              setShowNotifications(false);
            }}
            aria-label="Help"
            className="rounded-lg p-2 text-[var(--ff-muted)] hover:bg-[var(--ff-section)]"
          >
            <HelpCircle className="h-4 w-4" />
          </button>
          {showHelp && (
            <div className="ff-card absolute right-0 mt-2 w-72 p-3 shadow-xl">
              <p className="text-xs font-semibold text-[var(--ff-ink)]">Shortcuts</p>
              <ul className="mt-2 space-y-1.5 text-xs text-[var(--ff-muted)]">
                <li>• <kbd className="rounded border px-1">⌘K</kbd> Global search palette</li>
                <li>• Upload .txt, .vtt, or .json up to 5 MB</li>
                <li>• Click transcript lines or chapters to jump playback</li>
              </ul>
            </div>
          )}
        </div>

        <Link
          href="/settings"
          aria-label="Settings"
          className="rounded-lg p-2 text-[var(--ff-muted)] hover:bg-[var(--ff-section)]"
        >
          <Settings className="h-4 w-4" />
        </Link>
      </div>
    </header>
  );
}

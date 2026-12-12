"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Bell,
  HelpCircle,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
} from "lucide-react";
import { useTheme } from "@/hooks/useTheme";

interface HeaderProps {
  title: string;
  onOpenSidebar: () => void;
  onOpenGlobalSearch: () => void;
}

export function Header({ title, onOpenSidebar, onOpenGlobalSearch }: HeaderProps) {
  const { theme, toggleTheme } = useTheme();
  const [showHelp, setShowHelp] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95 sm:px-6">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden dark:hover:bg-slate-800"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="truncate text-base font-semibold text-slate-900 dark:text-slate-100 sm:text-lg">
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={onOpenGlobalSearch}
          className="hidden sm:flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-500 hover:border-brand-200 hover:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
        >
          <Search className="h-3.5 w-3.5 text-slate-400" />
          <span>Search all meetings...</span>
        </button>
        <button
          type="button"
          onClick={onOpenGlobalSearch}
          aria-label="Search meetings"
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 sm:hidden dark:text-slate-400 dark:hover:bg-slate-800"
        >
          <Search className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle dark mode"
          title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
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
            className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <Bell className="h-4 w-4" />
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-brand-600" />
          </button>
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-72 rounded-xl border border-slate-200 bg-white p-3 shadow-lg dark:border-slate-700 dark:bg-slate-900">
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                Recent Activity
              </p>
              <div className="mt-2 space-y-2 text-xs text-slate-600 dark:text-slate-300">
                <div className="rounded-lg bg-slate-50 p-2 dark:bg-slate-800">
                  8 seeded meetings ready with synced transcripts & summaries.
                </div>
                <div className="rounded-lg bg-slate-50 p-2 dark:bg-slate-800">
                  Tip: Click any transcript line or chapter to seek the player.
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
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <HelpCircle className="h-4 w-4" />
          </button>
          {showHelp && (
            <div className="absolute right-0 mt-2 w-72 rounded-xl border border-slate-200 bg-white p-3 shadow-lg dark:border-slate-700 dark:bg-slate-900">
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                Keyboard & Quick Tips
              </p>
              <ul className="mt-2 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                <li>• Press <kbd className="rounded border px-1">⌘K</kbd> / <kbd className="rounded border px-1">Ctrl+K</kbd> for global search</li>
                <li>• Upload .txt, .vtt, or .json files up to 5 MB</li>
                <li>• Click chapters or transcript rows to sync playback</li>
              </ul>
            </div>
          )}
        </div>

        <Link
          href="/settings"
          aria-label="Settings"
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
        >
          <Settings className="h-4 w-4" />
        </Link>

        <div
          title="Komal Garg (Workspace Owner)"
          className="ml-1 flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-xs font-semibold text-white"
        >
          KG
        </div>
      </div>
    </header>
  );
}

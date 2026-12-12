"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Menu, Moon, Sun, Upload, X } from "lucide-react";
import { useTheme } from "@/hooks/useTheme";
import { FirefliesLogoMark } from "./FredMascot";

interface LandingNavbarProps {
  onOpenDemo: () => void;
}

const NAV_LINKS = [
  { label: "Meetings", href: "/meetings" },
  { label: "Smart Search", href: "/search" },
  { label: "Soundbites", href: "/playlists" },
  { label: "Live Bot", href: "/upcoming" },
  { label: "Integrations", href: "/integrations" },
  { label: "Team", href: "/team" },
];

export function LandingNavbar({ onOpenDemo }: LandingNavbarProps) {
  const { theme, toggleTheme } = useTheme();
  const [bannerOpen, setBannerOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="sticky top-0 z-40">
      {bannerOpen && (
        <div className="relative flex items-center justify-center bg-[#6C5CE7] px-10 py-2 text-center text-xs font-medium text-white">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="rounded bg-[#22C55E] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-950">
              NEW
            </span>
            <span>
              Meet Fireflies Scheduler: free booking links, set up by Fred.{" "}
              <Link href="/upcoming" className="underline underline-offset-2 hover:text-white/90">
                Get your link →
              </Link>
            </span>
          </div>
          <button
            type="button"
            onClick={() => setBannerOpen(false)}
            aria-label="Close announcement"
            className="absolute right-3 rounded p-1 text-white/80 hover:bg-white/15 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <header className="border-b border-slate-200 bg-white/95 backdrop-blur dark:border-white/[0.09] dark:bg-[#0A0A0C]/95">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2">
              <FirefliesLogoMark className="h-6 w-6" />
              <span className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-50">
                fireflies.ai
              </span>
            </Link>

            <nav className="hidden items-center gap-5 lg:flex">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="text-sm font-medium text-slate-700 transition-colors hover:text-[#6C5CE7] dark:text-slate-300 dark:hover:text-[#A78BFA]"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="hidden items-center gap-2.5 md:flex">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              className="rounded-lg border border-slate-200 bg-slate-50 p-2 text-slate-700 hover:bg-slate-100 dark:border-white/[0.1] dark:bg-[#181822] dark:text-slate-200 dark:hover:bg-white/[0.1]"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={onOpenDemo}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 dark:border-white/[0.12] dark:bg-[#121218] dark:text-slate-100 dark:hover:bg-[#181822]"
            >
              <Upload className="h-3.5 w-3.5 text-[#6C5CE7]" />
              Upload Transcript
            </button>

            <Link
              href="/meetings"
              className="ff-btn-primary inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold"
            >
              Open Workspace
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="flex items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="rounded-lg p-2 text-slate-700 dark:text-slate-200"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle menu"
              className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/[0.06]"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="space-y-2 border-t border-slate-200 bg-white px-4 py-4 dark:border-white/[0.08] dark:bg-[#0A0A0C] md:hidden">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/[0.06]"
              >
                {item.label}
              </Link>
            ))}
            <div className="flex flex-col gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenDemo();
                }}
                className="rounded-lg border border-slate-300 px-4 py-2 text-center text-sm font-semibold text-slate-800 dark:border-white/[0.12] dark:text-slate-100"
              >
                Upload Transcript
              </button>
              <Link
                href="/meetings"
                className="ff-btn-primary rounded-lg px-4 py-2 text-center text-sm font-semibold"
              >
                Open Workspace →
              </Link>
            </div>
          </div>
        )}
      </header>
    </div>
  );
}

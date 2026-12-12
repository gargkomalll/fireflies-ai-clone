"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronDown, Menu, X } from "lucide-react";
import { FirefliesLogoMark } from "./FredMascot";

interface LandingNavbarProps {
  onOpenDemo: () => void;
}

const NAV_LINKS = [
  { label: "Product", href: "#remembers", hasMenu: true },
  { label: "Solutions", href: "#roles", hasMenu: true },
  { label: "Integration", href: "#tools", hasMenu: true },
  { label: "Resources", href: "#faq", hasMenu: true },
  { label: "Enterprise", href: "#security", hasMenu: false },
  { label: "Pricing", href: "/meetings", hasMenu: false },
];

export function LandingNavbar({ onOpenDemo }: LandingNavbarProps) {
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

      <header className="border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2">
              <FirefliesLogoMark className="h-6 w-6" />
              <span className="text-base font-bold tracking-tight text-slate-900">
                fireflies.ai
              </span>
            </Link>

            <nav className="hidden items-center gap-6 lg:flex">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  className="inline-flex items-center gap-1 text-sm font-medium text-slate-700 transition-colors hover:text-[#6C5CE7]"
                >
                  {item.label}
                  {item.hasMenu && <ChevronDown className="h-3.5 w-3.5 text-slate-400" />}
                </a>
              ))}
            </nav>
          </div>

          <div className="hidden items-center gap-3 md:flex">
            <Link
              href="/meetings"
              className="px-3 py-2 text-sm font-semibold text-[#6C5CE7] hover:text-[#5448ee]"
            >
              Open App / Login
            </Link>
            <button
              type="button"
              onClick={onOpenDemo}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50"
            >
              Request Demo
            </button>
            <Link
              href="/meetings"
              className="rounded-lg bg-[#6C5CE7] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#5B4BD6]"
            >
              Get Started
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="space-y-2 border-t border-slate-100 bg-white px-4 py-4 md:hidden">
            {NAV_LINKS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                {item.label}
              </a>
            ))}
            <div className="flex flex-col gap-2 pt-2">
              <Link
                href="/meetings"
                className="rounded-lg bg-[#6C5CE7] px-4 py-2 text-center text-sm font-semibold text-white"
              >
                Open Meetings App
              </Link>
            </div>
          </div>
        )}
      </header>
    </div>
  );
}

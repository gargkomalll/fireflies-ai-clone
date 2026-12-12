"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Calendar, Mail, MessageSquare, Users, Video } from "lucide-react";
import { FredMascot } from "./FredMascot";

const CYCLING_WORDS = ["Meetings", "Sales", "Recruiting", "Engineering"];

const STARS = [
  { top: "8%", left: "12%", size: 2, delay: "0s" },
  { top: "14%", left: "28%", size: 1.5, delay: "0.7s" },
  { top: "10%", left: "48%", size: 2, delay: "1.4s" },
  { top: "18%", left: "72%", size: 2, delay: "0.3s" },
  { top: "11%", left: "88%", size: 1.5, delay: "1.1s" },
  { top: "26%", left: "18%", size: 1.5, delay: "0.9s" },
  { top: "28%", left: "64%", size: 2, delay: "1.8s" },
  { top: "32%", left: "84%", size: 1.5, delay: "0.5s" },
  { top: "22%", left: "39%", size: 1.5, delay: "1.2s" },
  { top: "36%", left: "9%", size: 2, delay: "1.6s" },
];

const FLOATING_TILES = [
  { label: "Teams", icon: Users, color: "#6264A7", pos: "left-[8%] top-[54%]", delay: "0s" },
  { label: "Cal", icon: Calendar, color: "#3B82F6", pos: "left-[17%] top-[35%]", delay: "0.8s" },
  { label: "Meet", icon: Video, color: "#10B981", pos: "left-[29%] top-[24%]", delay: "1.4s" },
  { label: "LinkedIn", icon: MessageSquare, color: "#0A66C2", pos: "right-[29%] top-[24%]", delay: "0.4s" },
  { label: "Zoom", icon: Video, color: "#2D8CFF", pos: "right-[17%] top-[42%]", delay: "1.1s" },
  { label: "Gmail", icon: Mail, color: "#EA4335", pos: "right-[8%] top-[56%]", delay: "1.7s" },
];

interface LandingHeroProps {
  onOpenDemo: () => void;
}

export function LandingHero({ onOpenDemo }: LandingHeroProps) {
  const [wordIdx, setWordIdx] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setWordIdx((i) => (i + 1) % CYCLING_WORDS.length);
    }, 2400);
    return () => window.clearInterval(id);
  }, []);

  return (
    <section
      className="relative overflow-hidden pb-16 pt-16 sm:pt-20"
      style={{
        background:
          "linear-gradient(180deg, #0B1437 0%, #2B2A6C 42%, #7A4E7A 64%, #1A102E 72%, #0A0A0C 100%)",
      }}
    >
      {/* Twinkling starfield */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {STARS.map((s, idx) => (
          <span
            key={idx}
            className="absolute animate-pulse rounded-full bg-white/80"
            style={{
              top: s.top,
              left: s.left,
              width: `${s.size}px`,
              height: `${s.size}px`,
              animationDelay: s.delay,
            }}
          />
        ))}
      </div>

      <div className="relative mx-auto max-w-6xl px-4 text-center sm:px-6">
        <div className="inline-flex items-center gap-3 text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
          <span>Meet Fred</span>
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-[#1B193A]/90 shadow-[0_0_24px_rgba(139,92,246,0.5)] sm:h-14 sm:w-14">
            <FredMascot size={46} />
          </span>
        </div>

        <h1 className="mt-3 text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
          Your AI Teammate For{" "}
          <span className="bg-gradient-to-r from-[#C4B5FD] via-white to-[#A78BFA] bg-clip-text text-transparent">
            {CYCLING_WORDS[wordIdx]}
          </span>
        </h1>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/meetings"
            className="inline-flex items-center gap-2 rounded-lg bg-[#6C5CE7] px-6 py-3 text-sm font-semibold text-white shadow-[0_6px_24px_rgba(108,92,231,0.45)] transition-all hover:bg-[#5B4BD6] hover:-translate-y-0.5"
          >
            Get Started For Free
            <ArrowRight className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={onOpenDemo}
            className="rounded-lg border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur transition-colors hover:bg-white/15"
          >
            Request Demo
          </button>
        </div>

        {/* Glass Showcase Stage */}
        <div className="relative mx-auto mt-12 flex h-56 max-w-4xl items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-b from-[#170E34]/90 to-[#0B081B]/95 shadow-[0_24px_80px_rgba(0,0,0,0.65)] sm:h-64">
          <div
            aria-hidden="true"
            className="absolute h-48 w-96 rounded-full bg-[#6C5CE7]/25 blur-[70px]"
          />

          {FLOATING_TILES.map((tile) => {
            const Icon = tile.icon;
            return (
              <div
                key={tile.label}
                className={`animate-aurora-float absolute hidden sm:flex h-12 w-12 items-center justify-center rounded-xl border border-white/15 bg-white/10 shadow-lg backdrop-blur-md ${tile.pos}`}
                style={{ animationDelay: tile.delay }}
                title={tile.label}
              >
                <Icon className="h-5 w-5" style={{ color: tile.color }} />
              </div>
            );
          })}

          <div className="relative z-10 flex flex-col items-center">
            <FredMascot size={124} />
          </div>
        </div>

        {/* Social proof strip */}
        <div className="mt-12">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400">
            USED ACROSS <span className="text-[#A78BFA]">1 MILLION+</span> COMPANIES
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-8 text-lg font-bold tracking-wider text-slate-300/70 sm:gap-14">
            <span>COMPASS</span>
            <span className="font-semibold tracking-normal">Expedia</span>
            <span className="italic tracking-tight">NIKE</span>
            <span>▲ DELTA</span>
          </div>
        </div>
      </div>
    </section>
  );
}

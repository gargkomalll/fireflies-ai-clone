"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, MessageCircle, X } from "lucide-react";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { LandingHero } from "@/components/landing/LandingHero";
import { LandingSections } from "@/components/landing/LandingSections";
import { UploadTranscriptModal } from "@/components/meetings/UploadTranscriptModal";
import { FirefliesLogoMark } from "@/components/landing/FredMascot";

export function FirefliesLanding() {
  const router = useRouter();
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-white">
      <LandingNavbar onOpenDemo={() => setDemoModalOpen(true)} />
      <LandingHero onOpenDemo={() => setDemoModalOpen(true)} />
      <LandingSections />

      {/* Footer */}
      <footer className="border-t border-white/[0.08] bg-[#0A0A0C] py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
          <div className="flex items-center gap-2">
            <FirefliesLogoMark className="h-5 w-5" />
            <span className="text-sm font-bold text-white">fireflies.ai</span>
            <span className="text-xs text-slate-500">· AI Meeting Notes Clone</span>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs text-slate-400">
            <Link href="/meetings" className="hover:text-white">
              Meetings Library
            </Link>
            <Link href="/search" className="hover:text-white">
              Global Search
            </Link>
            <Link href="/integrations" className="hover:text-white">
              Integrations
            </Link>
            <Link href="/settings" className="hover:text-white">
              Settings
            </Link>
          </div>
        </div>
      </footer>

      {/* Floating bottom-right AskFred chat bubble */}
      <div className="fixed bottom-5 right-5 z-50">
        {chatOpen && (
          <div className="mb-3 w-72 rounded-2xl border border-white/15 bg-[#121216] p-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-white">AskFred Assistant</span>
              <button
                type="button"
                onClick={() => setChatOpen(false)}
                className="rounded p-1 text-slate-400 hover:bg-white/10"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              Jump straight into the live workspace to explore 8 seeded meetings, synced voice playback, Smart Search, and Soundbites.
            </p>
            <div className="mt-3 flex flex-col gap-2">
              <Link
                href="/meetings"
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#6C5CE7] px-3 py-2 text-xs font-semibold text-white hover:bg-[#5B4BD6]"
              >
                Open Meetings Library
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <button
                type="button"
                onClick={() => {
                  setChatOpen(false);
                  setDemoModalOpen(true);
                }}
                className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-white/10"
              >
                Upload a Transcript (.txt/.vtt/.json)
              </button>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => setChatOpen((v) => !v)}
          aria-label="Open AskFred helper"
          className="flex h-12 w-12 items-center justify-center rounded-full bg-[#6C5CE7] text-white shadow-[0_6px_24px_rgba(108,92,231,0.55)] transition-transform hover:scale-105 hover:bg-[#5B4BD6]"
        >
          <MessageCircle className="h-5 w-5" />
        </button>
      </div>

      <UploadTranscriptModal
        open={demoModalOpen}
        onClose={() => setDemoModalOpen(false)}
        onUploaded={(created) => router.push(`/meetings/${created.id}`)}
      />
    </div>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { GlobalSearchModal } from "./GlobalSearchModal";
import { AddToLiveMeetingModal } from "@/components/meetings/AddToLiveMeetingModal";
import { UploadTranscriptModal } from "@/components/meetings/UploadTranscriptModal";

interface AppShellProps {
  title: string;
  children: React.ReactNode;
}

export function AppShell({ title, children }: AppShellProps) {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [liveModalOpen, setLiveModalOpen] = useState(false);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="relative flex min-h-screen overflow-x-hidden bg-[#F5F6FA] text-slate-900 dark:bg-[#0A0B12] dark:text-slate-100">
      {/* Subtle twilight-indigo ambient glow (never blocks clicks or muddies text) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-80 opacity-30 dark:opacity-25"
        style={{
          background:
            "radial-gradient(ellipse 70% 55% at 50% 0%, rgba(124, 93, 250, 0.22) 0%, rgba(59, 130, 246, 0.08) 55%, transparent 100%)",
        }}
      />

      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onOpenGlobalSearch={() => setSearchOpen(true)}
      />
      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        <Header
          title={title}
          onOpenSidebar={() => setSidebarOpen(true)}
          onOpenGlobalSearch={() => setSearchOpen(true)}
          onOpenLiveModal={() => setLiveModalOpen(true)}
          onOpenUploadModal={() => setUploadModalOpen(true)}
        />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>

      <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
      <AddToLiveMeetingModal
        open={liveModalOpen}
        onClose={() => setLiveModalOpen(false)}
      />
      <UploadTranscriptModal
        open={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        onUploaded={(created) => router.push(`/meetings/${created.id}`)}
      />
    </div>
  );
}

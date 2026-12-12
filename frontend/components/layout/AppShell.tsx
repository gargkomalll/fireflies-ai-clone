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
    <div className="relative flex min-h-screen overflow-x-hidden bg-[#f6f7fb] dark:bg-[#0A0A0C]">
      {/* Cosmic Fireflies aurora mesh background */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden opacity-25 dark:opacity-100"
      >
        <div className="animate-aurora-float absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-[#6c5ce7]/20 blur-[120px]" />
        <div
          className="animate-aurora-float absolute top-1/3 right-1/6 h-80 w-80 rounded-full bg-[#3b82f6]/15 blur-[120px]"
          style={{ animationDelay: "3s" }}
        />
        <div className="absolute -bottom-24 left-1/2 h-72 w-72 rounded-full bg-[#8b5cf6]/15 blur-[110px]" />
      </div>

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

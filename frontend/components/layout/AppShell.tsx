"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { GlobalSearchModal } from "./GlobalSearchModal";
import { AddToLiveMeetingModal } from "@/components/meetings/AddToLiveMeetingModal";
import { UploadTranscriptModal } from "@/components/meetings/UploadTranscriptModal";
import { MeetingFormModal } from "@/components/meetings/MeetingFormModal";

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
  const [newManualOpen, setNewManualOpen] = useState(false);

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
    <div className="flex min-h-screen bg-[var(--ff-page)] text-[var(--ff-ink)]">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onOpenGlobalSearch={() => setSearchOpen(true)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          title={title}
          onOpenSidebar={() => setSidebarOpen(true)}
          onOpenGlobalSearch={() => setSearchOpen(true)}
          onOpenLiveModal={() => setLiveModalOpen(true)}
          onOpenUploadModal={() => setUploadModalOpen(true)}
          onOpenNewManual={() => setNewManualOpen(true)}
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
      <MeetingFormModal
        open={newManualOpen}
        onClose={() => setNewManualOpen(false)}
        onSaved={(created) => router.push(`/meetings/${created.id}`)}
      />
    </div>
  );
}

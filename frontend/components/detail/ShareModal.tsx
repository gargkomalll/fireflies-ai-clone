"use client";

import React, { useState } from "react";
import { Check, Copy, Globe, Lock, Users } from "lucide-react";
import { useToast } from "@/hooks/useToast";
import { Modal } from "@/components/ui/Modal";

interface ShareModalProps {
  open: boolean;
  onClose: () => void;
  meetingTitle: string;
  meetingId: number;
}

export function ShareModal({
  open,
  onClose,
  meetingTitle,
  meetingId,
}: ShareModalProps) {
  const { showToast } = useToast();
  const [linkAccess, setLinkAccess] = useState<"team" | "public">("team");
  const [copied, setCopied] = useState(false);

  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/meetings/${meetingId}`
      : `/meetings/${meetingId}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      showToast({ type: "success", title: "Meeting link copied" });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast({ type: "error", title: "Could not copy link" });
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Share Meeting"
      subtitle={meetingTitle}
    >
      <div className="space-y-4">
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-300">
          Team Collaboration &amp; external guest permissions are{" "}
          <strong>Coming Soon</strong>. You can copy the workspace link below for local testing.
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Access Level
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setLinkAccess("team")}
              className={`flex items-center gap-2 rounded-xl border p-3 text-left text-xs ${
                linkAccess === "team"
                  ? "border-brand-500 bg-brand-50/60 text-brand-700 dark:bg-brand-500/15 dark:text-brand-200"
                  : "border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300"
              }`}
            >
              <Lock className="h-4 w-4 shrink-0" />
              <div>
                <p className="font-semibold">Workspace Only</p>
                <p className="text-[11px] opacity-80">Komal &amp; team members</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setLinkAccess("public")}
              className={`flex items-center gap-2 rounded-xl border p-3 text-left text-xs ${
                linkAccess === "public"
                  ? "border-brand-500 bg-brand-50/60 text-brand-700 dark:bg-brand-500/15 dark:text-brand-200"
                  : "border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300"
              }`}
            >
              <Globe className="h-4 w-4 shrink-0" />
              <div>
                <p className="font-semibold">Anyone with Link</p>
                <p className="text-[11px] opacity-80">Preview toggle (Coming Soon)</p>
              </div>
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Meeting Link
          </label>
          <div className="mt-1 flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={shareUrl}
              className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            />
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-brand-700"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800">
          <span className="inline-flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5" />
            Pro Workspace · 4 members
          </span>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase dark:bg-slate-800">
            Coming Soon
          </span>
        </div>
      </div>
    </Modal>
  );
}

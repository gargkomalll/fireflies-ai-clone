import Link from "next/link";
import { ArrowRight, Hash, Sparkles } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";

const CHANNELS = [
  {
    name: "#sales-calls",
    count: 14,
    takeaway: "Latest: Approved 20% referral tier for Northstar Advisory.",
    gradient: "from-[#EC4899] to-[#8B5CF6]",
  },
  {
    name: "#product-sync",
    count: 12,
    takeaway: "Latest: Day-1 activation rose from 42% to 54% after checklist launch.",
    gradient: "from-[#6C5CE7] to-[#3B82F6]",
  },
  {
    name: "#engineering",
    count: 9,
    takeaway: "Latest: SQLite PRAGMA foreign_keys=ON & composite indexes verified.",
    gradient: "from-[#0EA5E9] to-[#6366F1]",
  },
  {
    name: "#customer-onboarding",
    count: 11,
    takeaway: "Latest: Apex Logistics migrating 40 weekly .vtt/.txt transcripts.",
    gradient: "from-[#10B981] to-[#14B8A6]",
  },
];

export default function ChannelsPage() {
  return (
    <AppShell title="Channels">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="ff-hero-banner animate-fade-up flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#6C5CE7]/15 px-2.5 py-0.5 text-xs font-semibold text-[#6C5CE7] dark:bg-white/10 dark:text-[#C4B5FD]">
              <Sparkles className="h-3.5 w-3.5" />
              One Fred. Many Roles · Coming Soon
            </span>
            <h2 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
              Topic &amp; Team Channels
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Automatically route meeting notes into organized folders by department, account, or tag.
            </p>
          </div>
          <Link
            href="/meetings"
            className="ff-btn-primary inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold"
          >
            Filter by Tags
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 animate-fade-up">
          {CHANNELS.map((ch) => (
            <div key={ch.name} className="ff-card p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ${ch.gradient} text-white shadow-sm`}
                  >
                    <Hash className="h-4 w-4" />
                  </div>
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                    {ch.name.replace("#", "")}
                  </span>
                </div>
                <span className="ff-surface rounded-full px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                  {ch.count} meetings
                </span>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {ch.takeaway}
              </p>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}

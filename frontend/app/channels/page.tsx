import Link from "next/link";
import { ArrowRight, Folder, Hash, Sparkles } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";

const CHANNELS = [
  { name: "#sales-calls", count: 14, rule: "Title contains 'Sales' or 'Business'", tint: "from-rose-500/15 to-purple-500/10" },
  { name: "#product-sync", count: 12, rule: "Tag = Product or Design", tint: "from-indigo-500/15 to-blue-500/10" },
  { name: "#engineering", count: 9, rule: "Tag = Engineering or Sprint", tint: "from-sky-500/15 to-indigo-500/10" },
  { name: "#customer-onboarding", count: 11, rule: "Tag = Customer or Onboarding", tint: "from-emerald-500/15 to-teal-500/10" },
];

export default function ChannelsPage() {
  return (
    <AppShell title="Channels">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="ff-glow-banner animate-fade-up p-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#6C5CE7]/15 px-2.5 py-0.5 text-xs font-semibold text-[#6C5CE7] dark:text-[#A78BFA]">
            <Sparkles className="h-3.5 w-3.5" />
            Auto-Routing Channels · Coming Soon
          </span>
          <h2 className="mt-2 text-xl font-bold text-slate-900 dark:text-slate-50">
            Topic &amp; Team Channels
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Organize meetings into automated topic folders based on rules, participants, or tags.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 animate-fade-up">
          {CHANNELS.map((ch) => (
            <div
              key={ch.name}
              className={`ff-card bg-gradient-to-br ${ch.tint} p-5 hover:border-[#6C5CE7]/40`}
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-50">
                  <Hash className="h-4 w-4 text-[#6C5CE7]" />
                  {ch.name.replace("#", "")}
                </span>
                <span className="ff-surface rounded-full px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                  {ch.count} meetings
                </span>
              </div>
              <p className="mt-2.5 flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
                <Folder className="h-3.5 w-3.5" />
                Rule: {ch.rule}
              </p>
            </div>
          ))}
        </div>

        <Link
          href="/meetings"
          className="ff-btn-primary inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold"
        >
          Filter by Tags in Meetings
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </AppShell>
  );
}

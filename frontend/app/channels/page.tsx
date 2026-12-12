import Link from "next/link";
import { ArrowRight, Folder, Hash, Sparkles } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";

const CHANNELS = [
  { name: "#product-sync", count: 14, rule: "Title contains 'Product' or 'Design'" },
  { name: "#engineering-arch", count: 9, rule: "Tag = Engineering or Sprint" },
  { name: "#customer-calls", count: 11, rule: "Tag = Customer or Onboarding" },
  { name: "#q4-marketing", count: 6, rule: "Host = Elena Rostova" },
];

export default function ChannelsPage() {
  return (
    <AppShell title="Channels">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-200">
            <Sparkles className="h-3.5 w-3.5" />
            Auto-Routing Channels · Coming Soon
          </span>
          <h2 className="mt-2 text-xl font-bold text-slate-900 dark:text-slate-100">
            Topic &amp; Team Channels
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Organize meetings into automated topic folders based on rules, participants, or tags.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {CHANNELS.map((ch) => (
            <div
              key={ch.name}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                  <Hash className="h-4 w-4 text-brand-600" />
                  {ch.name.replace("#", "")}
                </span>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {ch.count} meetings
                </span>
              </div>
              <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <Folder className="h-3.5 w-3.5" />
                Rule: {ch.rule}
              </p>
            </div>
          ))}
        </div>

        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
        >
          Filter by Tags in Meetings
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </AppShell>
  );
}

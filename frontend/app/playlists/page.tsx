import Link from "next/link";
import { ArrowRight, FolderKanban, Play, Sparkles } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";

const PLAYLISTS = [
  {
    title: "Q4 Customer Feature Requests",
    clips: 8,
    duration: "6m 40s",
    desc: "Top pain points and workflow wins clipped from onboarding calls.",
  },
  {
    title: "Architecture & Latency Decisions",
    clips: 5,
    duration: "4m 15s",
    desc: "Key technical trade-offs from Sprint Planning and Architecture Review.",
  },
  {
    title: "Executive Launch Highlights",
    clips: 6,
    duration: "5m 10s",
    desc: "Shareable 45-second soundbites summarizing Q4 KPIs.",
  },
];

export default function PlaylistsPage() {
  return (
    <AppShell title="Playlists">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-200">
            <Sparkles className="h-3.5 w-3.5" />
            Soundbite Reels · Coming Soon
          </span>
          <h2 className="mt-2 text-xl font-bold text-slate-900 dark:text-slate-100">
            Curated Soundbite Playlists
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Group individual meeting soundbites into cross-meeting playlists. You can already clip and loop soundbites inside any Meeting Detail page.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {PLAYLISTS.map((pl) => (
            <div
              key={pl.title}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <div className="flex items-center justify-between">
                  <FolderKanban className="h-5 w-5 text-brand-600" />
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {pl.clips} clips · {pl.duration}
                  </span>
                </div>
                <h3 className="mt-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {pl.title}
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{pl.desc}</p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand-600 dark:text-brand-200">
                <Play className="h-3.5 w-3.5" />
                Playlist Reel (Coming Soon)
              </span>
            </div>
          ))}
        </div>

        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
        >
          Create Soundbites in a Meeting
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </AppShell>
  );
}

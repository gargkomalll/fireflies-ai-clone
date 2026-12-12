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
    <AppShell title="Soundbites & Playlists">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="ff-glow-banner animate-fade-up p-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#6C5CE7]/15 px-2.5 py-0.5 text-xs font-semibold text-[#6C5CE7] dark:text-[#A78BFA]">
            <Sparkles className="h-3.5 w-3.5" />
            Soundbite Reels · Coming Soon
          </span>
          <h2 className="mt-2 text-xl font-bold text-slate-900 dark:text-slate-50">
            Curated Soundbite Playlists
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Group meeting soundbites into cross-meeting playlists. You can already clip and loop soundbites inside any Meeting Detail page.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 animate-fade-up">
          {PLAYLISTS.map((pl) => (
            <div
              key={pl.title}
              className="ff-card flex flex-col justify-between p-4 hover:border-[#6C5CE7]/40"
            >
              <div>
                <div className="flex items-center justify-between">
                  <FolderKanban className="h-5 w-5 text-[#6C5CE7]" />
                  <span className="ff-surface rounded-full px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:text-slate-300">
                    {pl.clips} clips · {pl.duration}
                  </span>
                </div>
                <h3 className="mt-3 text-sm font-semibold text-slate-900 dark:text-slate-50">
                  {pl.title}
                </h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{pl.desc}</p>

                {/* Waveform preview bars */}
                <div className="mt-3 flex h-5 items-end gap-1 opacity-75" aria-hidden="true">
                  {[40, 75, 55, 95, 60, 85, 45, 70, 90, 50, 65, 80].map((h, i) => (
                    <span
                      key={i}
                      className="flex-1 rounded-full bg-[#6C5CE7]/60"
                      style={{ height: `${h}%` }}
                    />
                  ))}
                </div>
              </div>

              <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#6C5CE7] dark:text-[#A78BFA]">
                <Play className="h-3.5 w-3.5" />
                Playlist Reel (Coming Soon)
              </span>
            </div>
          ))}
        </div>

        <Link
          href="/meetings"
          className="ff-btn-primary inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold"
        >
          Create Soundbites in a Meeting
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </AppShell>
  );
}

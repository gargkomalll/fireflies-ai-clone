"use client";

import React, { useMemo, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/ui/PageHeader";
import { SearchBar } from "@/components/ui/SearchBar";
import { PlatformIcon } from "@/components/ui/PlatformIcon";
import { EmptyState } from "@/components/ui/EmptyState";
import { useToast } from "@/hooks/useToast";

type IntegrationStatus = "connected" | "available" | "soon";

interface IntegrationApp {
  id: string;
  name: string;
  category: string;
  desc: string;
  status: IntegrationStatus;
}

const INITIAL_APPS: IntegrationApp[] = [
  { id: "zoom", name: "Zoom", category: "Meetings", desc: "Auto-join Zoom meetings and capture speaker labels.", status: "connected" },
  { id: "google_meet", name: "Google Meet", category: "Meetings", desc: "Record and transcribe Google Meet calls.", status: "connected" },
  { id: "slack", name: "Slack", category: "Collaboration", desc: "Post meeting recaps and action items to channels.", status: "connected" },
  { id: "teams", name: "Microsoft Teams", category: "Meetings", desc: "Capture Teams calls with participant sync.", status: "available" },
  { id: "gmail", name: "Gmail", category: "Email", desc: "Draft follow-up emails from meeting decisions.", status: "available" },
  { id: "outlook", name: "Outlook", category: "Email", desc: "Sync calendar invites and send recap emails.", status: "available" },
  { id: "notion", name: "Notion", category: "Collaboration", desc: "Export structured notes into Notion pages.", status: "available" },
  { id: "linear", name: "Linear", category: "Project management", desc: "Push action items straight into Linear issues.", status: "available" },
  { id: "jira", name: "Jira", category: "Project management", desc: "Create Jira tickets from assigned tasks.", status: "soon" },
  { id: "asana", name: "Asana", category: "Project management", desc: "Sync due dates and assignees to Asana.", status: "soon" },
  { id: "hubspot", name: "HubSpot", category: "CRM", desc: "Log call notes and deal updates to HubSpot.", status: "soon" },
  { id: "salesforce", name: "Salesforce", category: "CRM", desc: "Attach call summaries to Salesforce opportunities.", status: "soon" },
  { id: "greenhouse", name: "Greenhouse", category: "ATS", desc: "Send interview scorecards to Greenhouse.", status: "soon" },
];

const CATEGORIES = ["All", "Meetings", "Email", "Collaboration", "CRM", "Project management", "ATS"];

export default function IntegrationsPage() {
  const { showToast } = useToast();
  const [apps, setApps] = useState<IntegrationApp[]>(INITIAL_APPS);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return apps.filter((a) => {
      const catOk = category === "All" || a.category === category;
      const qOk = !q || a.name.toLowerCase().includes(q) || a.desc.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [apps, category, query]);

  const connectedApps = filtered.filter((a) => a.status === "connected");
  const otherApps = filtered.filter((a) => a.status !== "connected");

  const toggleApp = (app: IntegrationApp) => {
    if (app.status === "soon") return;
    const nextStatus: IntegrationStatus = app.status === "connected" ? "available" : "connected";
    setApps((prev) => prev.map((a) => (a.id === app.id ? { ...a, status: nextStatus } : a)));
    showToast({
      type: "success",
      title: nextStatus === "connected" ? `${app.name} connected` : `${app.name} disconnected`,
    });
  };

  return (
    <AppShell title="Integrations">
      <div className="mx-auto max-w-5xl space-y-6">
        <PageHeader
          title="Integrations"
          subtitle="Connect your video, calendar, email, and team tools."
        />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <SearchBar
            value={query}
            onChange={setQuery}
            placeholder="Search integrations..."
            className="sm:w-72"
          />
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  category === cat
                    ? "bg-[#7C5DFA] text-white"
                    : "ff-surface text-[var(--ff-muted)] hover:text-[var(--ff-ink)]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 && (
          <EmptyState
            title="No integrations found"
            description="Try a different search term or category filter."
          />
        )}

        {connectedApps.length > 0 && (
          <section className="space-y-3">
            <h3 className="ff-label-caps">Connected ({connectedApps.length})</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {connectedApps.map((app) => (
                <div key={app.id} className="ff-card flex flex-col justify-between p-4">
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <PlatformIcon platform={app.id} className="h-7 w-7" />
                        <span className="text-sm font-semibold text-[var(--ff-ink)]">{app.name}</span>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        Connected
                      </span>
                    </div>
                    <p className="mt-2.5 text-xs leading-relaxed text-[var(--ff-muted)]">{app.desc}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleApp(app)}
                    className="ff-surface mt-4 w-full rounded-lg py-1.5 text-xs font-semibold text-[var(--ff-ink)] hover:border-[#7C5DFA]/50"
                  >
                    Manage
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {otherApps.length > 0 && (
          <section className="space-y-3">
            <h3 className="ff-label-caps">Directory ({otherApps.length})</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {otherApps.map((app) => (
                <div key={app.id} className="ff-card flex flex-col justify-between p-4">
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <PlatformIcon platform={app.id} className="h-7 w-7" />
                        <span className="text-sm font-semibold text-[var(--ff-ink)]">{app.name}</span>
                      </div>
                      <span className="text-[11px] text-[var(--ff-muted)]">{app.category}</span>
                    </div>
                    <p className="mt-2.5 text-xs leading-relaxed text-[var(--ff-muted)]">{app.desc}</p>
                  </div>

                  {app.status === "soon" ? (
                    <button
                      type="button"
                      disabled
                      className="ff-surface mt-4 flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-lg py-1.5 text-xs font-medium text-[var(--ff-muted)] opacity-70"
                    >
                      <span>Connect</span>
                      <span className="rounded bg-[var(--ff-raised)] px-1.5 py-0.5 text-[10px]">
                        Soon
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => toggleApp(app)}
                      className="ff-btn-primary mt-4 w-full rounded-lg py-1.5 text-xs font-semibold"
                    >
                      Connect
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </AppShell>
  );
}

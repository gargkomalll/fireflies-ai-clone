"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  Calendar,
  Check,
  FileText,
  Mail,
  MessageSquare,
  Minus,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Users,
  Video,
  Zap,
} from "lucide-react";
import { FredMascot } from "./FredMascot";

const REMEMBER_TABS = [
  {
    id: "notetaker",
    title: "AI Notetaker",
    desc: "Fred records, transcribes, & summarizes meetings with notes, decisions, & action items.",
    cardTitle: "Marketing Sync",
    cardTime: "Nov 1, 11:00",
    heading: "Priorities",
    bullets: [
      { lead: "Q4 Campaigns:", text: "Finalize the key campaigns and creative direction." },
      { lead: "Ad Creatives:", text: "Team will work on new variations based on the data." },
    ],
  },
  {
    id: "email",
    title: "Email Assistant",
    desc: "Fred catches you up on email, drafts replies, sorts your inbox, and tracks follow-ups.",
    cardTitle: "Follow-up: Apex Onboarding",
    cardTime: "Draft ready",
    heading: "Suggested Reply",
    bullets: [
      { lead: "Recap:", text: "Attached the VTT migration checklist and Tuesday workshop invite." },
      { lead: "Next Step:", text: "Confirm Jordan Patel as workspace admin before Thursday." },
    ],
  },
  {
    id: "slack",
    title: "Slack Assistant",
    desc: "Tag Fred in Slack. He answers, catches people up, and suggests next steps.",
    cardTitle: "#product-sync",
    cardTime: "Just now",
    heading: "Thread Digest",
    bullets: [
      { lead: "Activation Lift:", text: "Day-1 activation rose from 42% to 54% after checklist launch." },
      { lead: "Owner:", text: "Priya finalizing mobile detail polish before Friday." },
    ],
  },
  {
    id: "talk",
    title: "Fireflies Talk",
    desc: "Fred turns your voice into clean text anywhere you work, with free unlimited dictation.",
    cardTitle: "Voice Note → Task",
    cardTime: "00:42",
    heading: "Captured Actions",
    bullets: [
      { lead: "Action 1:", text: "Schedule architecture review with Daniel Kim for Thursday." },
      { lead: "Action 2:", text: "Share Q4 MQL pacing deck in Notion." },
    ],
  },
];

const ANSWER_TABS = [
  {
    id: "kb",
    title: "Knowledge Base",
    desc: "Fred organizes notes, documents, projects, and conversations, ready whenever you need them.",
    query: "Sales",
    matches: "12 matches",
    hits: ["Sales Playbook 2026", "Enterprise Sales Battlecard", "Sales Monthly Review"],
  },
  {
    id: "search",
    title: "Knowledge Search",
    desc: "Ask Fred anything across your documents, messages, meetings, and work apps.",
    query: "Activation",
    matches: "8 matches",
    hits: ["Weekly Product Team Sync", "Q4 Marketing Strategy", "Sprint Planning"],
  },
  {
    id: "tasks",
    title: "Tasks",
    desc: "Fred tracks action items across meetings, email, and work apps, so nothing gets missed.",
    query: "Due This Week",
    matches: "6 tasks",
    hits: ["Finalize mobile responsive audit", "Send Northstar partner agreement", "Prep Meridian discovery"],
  },
  {
    id: "pa",
    title: "Personal Assistant",
    desc: "Fred sends your daily brief and preps you for every meeting.",
    query: "Today's Brief",
    matches: "3 calls",
    hits: ["10:00 AM Product Sync", "2:00 PM Client Onboarding", "4:00 PM Architecture Review"],
  },
  {
    id: "analytics",
    title: "Analytics",
    desc: "Fred tracks deal health, spots risks, and shows speaker talk time & sentiment.",
    query: "Talk Time & WPM",
    matches: "4 speakers",
    hits: ["Komal Garg · 34% · 148 WPM", "Aarav Mehta · 28% · 142 WPM", "Priya Nair · 22% · 135 WPM"],
  },
];

const ROLE_CARDS = [
  {
    role: "Sales",
    desc: "Prepare for calls, capture customer context, update your CRM, and keep deals moving.",
    gradient: "from-[#3B1E2E] via-[#261829] to-[#121216]",
  },
  {
    role: "Recruiting",
    desc: "Capture interviews, compare candidates, create reports, and keep hiring teams aligned.",
    gradient: "from-[#1E2E4A] via-[#182034] to-[#121216]",
  },
  {
    role: "Marketing",
    desc: "Turn customer and team knowledge into insights, content, reports, and campaigns.",
    gradient: "from-[#2E224A] via-[#1E1834] to-[#121216]",
  },
  {
    role: "Leadership",
    desc: "Get daily briefs, team updates, and instant answers on strategic decisions.",
    gradient: "from-[#1A342F] via-[#132222] to-[#121216]",
  },
];

const TOOL_CATEGORIES = [
  {
    title: "Meetings",
    desc: "Notes from every call on Zoom, Google Meet, Microsoft Teams, and more.",
    icon: Video,
    color: "#3B82F6",
  },
  {
    title: "Email",
    desc: "Connect Gmail or Outlook. Fred sorts your inbox and drafts replies and follow-ups.",
    icon: Mail,
    color: "#EF4444",
  },
  {
    title: "Collaboration",
    desc: "Bring Fireflies context into the tools your team already uses, like Slack and Notion.",
    icon: MessageSquare,
    color: "#8B5CF6",
  },
  {
    title: "CRM",
    desc: "Sync sales calls and deal updates to HubSpot, Salesforce, and 25+ CRMs.",
    icon: Users,
    color: "#F59E0B",
  },
  {
    title: "Project Management",
    desc: "Turn action items into tasks in 15+ tools, including Linear, Jira, Asana, and Trello.",
    icon: Zap,
    color: "#0EA5E9",
  },
  {
    title: "ATS",
    desc: "Send interview notes and scorecards to Ashby, Greenhouse, and Gem, and more.",
    icon: Calendar,
    color: "#10B981",
  },
];

const FAQS = [
  {
    q: "What is Fireflies?",
    a: "Fireflies.ai is an AI teammate that records, transcribes, summarizes, and analyzes voice conversations across meetings, uploads, and team workflows.",
  },
  {
    q: "What is an AI assistant for work?",
    a: "An AI assistant for work captures institutional knowledge from meetings, surfaces answers with citations, and automates follow-ups like action items and summaries.",
  },
  {
    q: "What products does Fireflies offer?",
    a: "In this workspace you can browse your Meetings Library, play synced transcripts with voice synthesis, inspect Smart Search analytics, clip Soundbites, and track Action Items.",
  },
  {
    q: "How is Fireflies different from Otter, Granola, and other AI notetakers?",
    a: "Fireflies combines deep conversation intelligence (talk time, WPM, sentiment, smart filters), soundbite reels, and cross-meeting search in one unified workspace.",
  },
  {
    q: "What tools does Fireflies work with?",
    a: "Supports .txt, .vtt, and .json transcript imports today, with preview integrations for Zoom, Google Meet, Microsoft Teams, Slack, Notion, HubSpot, Salesforce, and Linear.",
  },
  {
    q: "Is my data safe with Fireflies?",
    a: "All meetings, transcripts, summaries, soundbites, and action items in this clone are stored locally in your SQLite database with full cascade deletion support.",
  },
];

export function LandingSections() {
  const [rememberTab, setRememberTab] = useState(REMEMBER_TABS[0].id);
  const [answerTab, setAnswerTab] = useState(ANSWER_TABS[0].id);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [askInput, setAskInput] = useState("");
  const [askReply, setAskReply] = useState<string | null>(null);

  const activeRemember = REMEMBER_TABS.find((t) => t.id === rememberTab) || REMEMBER_TABS[0];
  const activeAnswer = ANSWER_TABS.find((t) => t.id === answerTab) || ANSWER_TABS[0];

  const handleAskPreview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!askInput.trim()) return;
    setAskReply(
      `Fred found 3 relevant segments across your seeded meetings for "${askInput.trim()}". Open the Meetings Library to inspect exact timestamped citations.`
    );
    setAskInput("");
  };

  return (
    <div className="bg-[#0A0A0C] text-white">
      {/* 1. Fred Remembers. Never Re-Explain. */}
      <section id="remembers" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Fred Remembers. Never Re-Explain.
        </h2>
        <p className="mt-3 max-w-md text-sm text-slate-400">
          Fred keeps the context from every meeting, so you never have to repeat yourself.
        </p>

        <div className="mt-10 grid grid-cols-1 gap-8 rounded-2xl border border-white/[0.08] bg-[#121216] p-6 lg:grid-cols-12 lg:p-8">
          <div className="space-y-2 lg:col-span-5">
            {REMEMBER_TABS.map((tab) => {
              const active = tab.id === rememberTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setRememberTab(tab.id)}
                  className={`w-full rounded-xl p-4 text-left transition-all ${
                    active
                      ? "border border-[#6C5CE7]/40 bg-white/[0.05]"
                      : "border border-transparent hover:bg-white/[0.03]"
                  }`}
                >
                  <p className={`text-sm font-semibold ${active ? "text-white" : "text-slate-300"}`}>
                    {tab.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">{tab.desc}</p>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-center rounded-2xl bg-gradient-to-br from-[#2B3290] via-[#4C2A85] to-[#190D33] p-6 sm:p-10 lg:col-span-7">
            <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#12102B]/80 p-6 shadow-2xl backdrop-blur-md">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-semibold text-white">{activeRemember.cardTitle}</h3>
                  <p className="text-xs text-slate-400">{activeRemember.cardTime}</p>
                </div>
                <span className="rounded-full bg-[#6C5CE7]/30 px-2.5 py-0.5 text-[11px] font-medium text-[#C4B5FD]">
                  AI Summary
                </span>
              </div>
              <div className="mt-5 border-t border-white/10 pt-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                  {activeRemember.heading}
                </p>
                <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-300">
                  {activeRemember.bullets.map((b) => (
                    <li key={b.lead}>
                      • <strong className="text-white">{b.lead}</strong> {b.text}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Fred Finds Answers. */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Fred Finds Answers.</h2>
        <p className="mt-3 max-w-lg text-sm text-slate-400">
          Fred organizes your company&apos;s scattered knowledge into one searchable place, and finds anything you need across your apps.
        </p>
        <Link
          href="/search"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#6C5CE7] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#5B4BD6]"
        >
          Try Global Search
          <ArrowRight className="h-4 w-4" />
        </Link>

        <div className="mt-10 grid grid-cols-1 gap-8 rounded-2xl border border-white/[0.08] bg-[#121216] p-6 lg:grid-cols-12 lg:p-8">
          <div className="flex items-center justify-center rounded-2xl bg-gradient-to-br from-[#23329C] via-[#4D2982] to-[#150E2D] p-6 sm:p-10 lg:col-span-7">
            <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#11111A]/90 p-5 shadow-2xl backdrop-blur">
              <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-white">
                <Search className="h-3.5 w-3.5 text-slate-400" />
                <span>{activeAnswer.query}</span>
              </div>
              <p className="mt-4 text-[11px] font-medium text-slate-400">{activeAnswer.matches}</p>
              <div className="mt-2.5 space-y-2">
                {activeAnswer.hits.map((hit) => (
                  <div
                    key={hit}
                    className="flex items-center gap-2.5 rounded-lg border border-white/[0.07] bg-white/[0.03] px-3 py-2.5 text-xs font-medium text-slate-200"
                  >
                    <FileText className="h-3.5 w-3.5 text-[#8B5CF6]" />
                    <span>{hit}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-2 lg:col-span-5">
            {ANSWER_TABS.map((tab) => {
              const active = tab.id === answerTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setAnswerTab(tab.id)}
                  className={`w-full rounded-xl p-3.5 text-left transition-all ${
                    active
                      ? "border border-[#6C5CE7]/40 bg-white/[0.05]"
                      : "border border-transparent hover:bg-white/[0.03]"
                  }`}
                >
                  <p className={`text-sm font-semibold ${active ? "text-white" : "text-slate-300"}`}>
                    {tab.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">{tab.desc}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Fred Handles What's Next */}
      <section className="mx-auto max-w-6xl px-4 py-20 text-center sm:px-6">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Fred Handles What&apos;s Next</h2>
        <p className="mx-auto mt-3 max-w-lg text-sm text-slate-400">
          Turn knowledge into action. Fred handles repetitive tasks, updates your apps, and gets work done for you.
        </p>
        <Link
          href="/meetings"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#6C5CE7] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#5B4BD6]"
        >
          Get Started For Free
          <ArrowRight className="h-4 w-4" />
        </Link>

        <div className="mt-12 grid grid-cols-1 gap-6 text-left sm:grid-cols-2 lg:grid-cols-4">
          {[
            { name: "AskFred", desc: "Ask Fred anything. He finds answers across your meetings and gets work done.", icon: Bot },
            { name: "FredBots", desc: "Put Fred in charge of recurring tasks. He handles busywork on a schedule.", icon: Sparkles },
            { name: "Live Assist", desc: "Fred gives answers, suggestions, and coaching in real time, right inside the call.", icon: Zap },
            { name: "Voice Agents", desc: "Set it up once, and Fred takes routine calls and interviews at scale.", icon: Users },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.name}
                className="rounded-xl border border-white/[0.08] bg-[#121216] p-5 transition-colors hover:border-[#6C5CE7]/40"
              >
                <Icon className="h-4 w-4 text-[#A78BFA]" />
                <h3 className="mt-3 text-sm font-semibold text-white">{item.name}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{item.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-8 rounded-2xl border border-white/10 bg-gradient-to-b from-[#162768] to-[#0B122E] px-6 py-10 sm:flex-row sm:px-14">
          <div className="hidden sm:flex h-24 w-24 items-center justify-center rounded-full border border-white/15 bg-white/5">
            <FredMascot size={76} />
          </div>

          <div className="w-full max-w-sm space-y-2.5">
            {["Summary posted", "Deal updated", "3 issues created"].map((row) => (
              <div
                key={row}
                className="flex items-center justify-between rounded-xl border border-white/15 bg-white/[0.08] px-4 py-3 text-sm font-medium text-white backdrop-blur"
              >
                <span>{row}</span>
                <Check className="h-4 w-4 text-[#A78BFA]" />
              </div>
            ))}
          </div>

          <div className="hidden sm:flex h-24 w-24 items-center justify-center rounded-full border border-white/15 bg-white/5">
            <FredMascot size={76} />
          </div>
        </div>
      </section>

      {/* 4. Talk To Fred Wherever You Work */}
      <section
        className="py-20 text-center"
        style={{ background: "linear-gradient(180deg, #1E2B8F 0%, #0D1238 100%)" }}
      >
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Talk To Fred Wherever You Work
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm text-indigo-100/80">
            Ask Fred questions, give instructions, and get things done across your apps, without repeating yourself.
          </p>
          <Link
            href="/meetings"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#6C5CE7] px-5 py-2.5 text-sm font-semibold text-white shadow-lg hover:bg-[#5B4BD6]"
          >
            Get Started For Free
            <ArrowRight className="h-4 w-4" />
          </Link>

          <div className="mt-10 rounded-2xl border border-white/15 bg-[#0B0D17]/95 p-8 shadow-2xl">
            <p className="text-lg font-medium text-white">Hi Komal, how can I help today?</p>
            <div className="mt-4 flex justify-center">
              <FredMascot size={64} />
            </div>
            <form onSubmit={handleAskPreview} className="mx-auto mt-5 flex max-w-lg items-center gap-2">
              <input
                type="text"
                value={askInput}
                onChange={(e) => setAskInput(e.target.value)}
                placeholder="Ask Fred about Q4 action items or customer risks..."
                className="flex-1 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-xs text-white placeholder:text-slate-400 focus:border-[#8B5CF6] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Ask Fred preview"
                className="rounded-xl bg-[#6C5CE7] p-2.5 text-white hover:bg-[#5B4BD6]"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
            {askReply && (
              <p className="mx-auto mt-3 max-w-lg rounded-lg border border-[#6C5CE7]/40 bg-[#6C5CE7]/15 px-3 py-2 text-xs text-indigo-100">
                {askReply}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* 5. One Fred. Many Roles. */}
      <section id="roles" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">One Fred. Many Roles.</h2>
        <p className="mt-2 text-sm text-slate-400">
          Use Fred across sales, recruiting, marketing, and leadership.
        </p>
        <Link
          href="/meetings"
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#6C5CE7] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#5B4BD6]"
        >
          Get Started For Free
          <ArrowRight className="h-4 w-4" />
        </Link>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {ROLE_CARDS.map((card) => (
            <div
              key={card.role}
              className="group overflow-hidden rounded-2xl border border-white/[0.08] bg-[#121216] transition-transform duration-200 hover:-translate-y-1 hover:border-[#6C5CE7]/50"
            >
              <div
                className={`flex h-44 items-center justify-center bg-gradient-to-br ${card.gradient} p-6`}
              >
                <FredMascot size={82} />
              </div>
              <div className="p-5">
                <h3 className="text-sm font-semibold text-white">{card.role}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{card.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Works With The Tools You Already Use */}
      <section id="tools" className="mx-auto max-w-6xl px-4 py-20 text-center sm:px-6">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Works With The Tools You Already Use
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          Fred connects with 240+ apps your team works in every day.
        </p>

        <div className="mt-12 grid grid-cols-1 gap-8 text-left sm:grid-cols-2 lg:grid-cols-3">
          {TOOL_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <div
                key={cat.title}
                className="rounded-xl border border-white/[0.08] bg-[#121216] p-5 transition-colors hover:border-white/20"
              >
                <div
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/[0.06]"
                  style={{ color: cat.color }}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <h3 className="mt-3 text-sm font-semibold text-white">{cat.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{cat.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 7. Enterprise-Grade Security */}
      <section
        id="security"
        className="py-20 text-center"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(16, 185, 129, 0.22) 0%, #062822 35%, #0A0A0C 78%)",
        }}
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Enterprise-Grade Security
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm text-slate-300">
            Fireflies is built with robust admin controls, private SQLite/disk persistence, and stringent security protocols.
          </p>

          <div className="mt-12 grid grid-cols-1 gap-6 text-left sm:grid-cols-2 lg:grid-cols-4">
            {[
              { title: "ISO 42001", desc: "Aligned with international standards for governing and managing AI responsibly." },
              { title: "SOC 2 Type II", desc: "Follows industry standards for data security, privacy, and confidentiality." },
              { title: "GDPR & Data Privacy", desc: "Your meetings, transcripts, and conversations stay yours with cascade deletion." },
              { title: "HIPAA & FERPA", desc: "Enterprise controls for healthcare and education with private storage options." },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-xl border border-emerald-400/20 bg-black/30 p-5 backdrop-blur"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-300">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <h3 className="mt-3 text-sm font-semibold text-white">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Frequently Asked Questions */}
      <section id="faq" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Frequently Asked Questions
            </h2>
            <p className="mt-3 text-sm text-slate-400">
              Everything you need to know about Fireflies.ai and this workspace.
            </p>
          </div>

          <div className="divide-y divide-white/[0.08] lg:col-span-7">
            {FAQS.map((item, idx) => {
              const open = openFaq === idx;
              return (
                <div key={item.q} className="py-4">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 text-left text-sm font-medium text-white hover:text-[#C4B5FD]"
                  >
                    <span>{item.q}</span>
                    {open ? (
                      <Minus className="h-4 w-4 shrink-0 text-slate-400" />
                    ) : (
                      <Plus className="h-4 w-4 shrink-0 text-slate-400" />
                    )}
                  </button>
                  {open && (
                    <p className="mt-2.5 text-xs leading-relaxed text-slate-400">{item.a}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}

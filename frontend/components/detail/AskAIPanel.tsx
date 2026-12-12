"use client";

import React, { useState } from "react";
import { Loader2, Send, Sparkles } from "lucide-react";
import { api } from "@/lib/api";
import { formatTimestamp } from "@/lib/format";
import type { AskAIResponse } from "@/types/meeting";

interface AskAIPanelProps {
  meetingId: number;
  onSeek: (seconds: number) => void;
}

interface Message {
  role: "user" | "assistant";
  text: string;
  mode?: string;
  citations?: AskAIResponse["citations"];
}

const SUGGESTED_PROMPTS = [
  "What decisions were finalized?",
  "What metrics or numbers were mentioned?",
  "What are the main risks or blockers?",
];

export function AskAIPanel({ meetingId, onSeek }: AskAIPanelProps) {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);

  const ask = async (promptText: string) => {
    const q = promptText.trim();
    if (!q || loading) return;
    setMessages((prev) => [...prev, { role: "user", text: q }]);
    setQuestion("");
    setLoading(true);
    try {
      const res = await api.askAI(meetingId, q);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: res.answer,
          mode: res.mode,
          citations: res.citations,
        },
      ]);
    } catch (errObj) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text:
            errObj instanceof Error
              ? errObj.message
              : "Could not answer right now.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="border-b border-slate-100 p-4 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-brand-600 dark:text-brand-200" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            AskFred Meeting Assistant
          </h3>
        </div>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Ask questions grounded in this meeting&apos;s transcript with clickable timestamp citations.
        </p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {SUGGESTED_PROMPTS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => ask(p)}
              className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:border-brand-300 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="custom-scrollbar max-h-80 space-y-3 overflow-y-auto p-4">
        {messages.length === 0 && (
          <p className="py-6 text-center text-xs text-slate-400">
            Ask a question below or pick one of the suggested prompts above.
          </p>
        )}
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`rounded-xl p-3 text-sm ${
              m.role === "user"
                ? "ml-8 bg-brand-600 text-white"
                : "mr-4 border border-slate-100 bg-slate-50 text-slate-800 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-200"
            }`}
          >
            <p className="leading-relaxed">{m.text}</p>
            {m.citations && m.citations.length > 0 && (
              <div className="mt-2.5 space-y-1.5 border-t border-slate-200/80 pt-2 dark:border-slate-700">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                  Sources ({m.mode === "llm" ? "LLM" : "Transcript Retrieval"})
                </p>
                {m.citations.map((c, cIdx) => (
                  <button
                    key={cIdx}
                    type="button"
                    onClick={() => onSeek(c.start_time)}
                    className="block w-full rounded-lg bg-white p-2 text-left text-xs text-slate-600 shadow-sm ring-1 ring-slate-200/80 hover:ring-brand-300 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700"
                  >
                    <span className="font-mono font-semibold text-brand-600 dark:text-brand-200">
                      [{formatTimestamp(c.start_time)}] {c.speaker_name}:
                    </span>{" "}
                    {c.text}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-brand-600" />
            Searching transcript...
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(question);
        }}
        className="flex items-center gap-2 border-t border-slate-100 p-3 dark:border-slate-800"
      >
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask anything about this meeting..."
          className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
        />
        <button
          type="submit"
          disabled={loading || !question.trim()}
          aria-label="Send question"
          className="rounded-lg bg-brand-600 p-2 text-white hover:bg-brand-700 disabled:opacity-40"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}

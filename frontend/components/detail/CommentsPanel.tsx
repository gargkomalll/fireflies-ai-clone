"use client";

import React, { useState } from "react";
import { MessageSquare, Send, Trash2 } from "lucide-react";
import { api } from "@/lib/api";
import { formatMeetingDateTime } from "@/lib/format";
import { useToast } from "@/hooks/useToast";
import type { CommentItem, TranscriptSegment } from "@/types/meeting";

interface CommentsPanelProps {
  meetingId: number;
  comments: CommentItem[];
  highlightedSegment: TranscriptSegment | null;
  onClearHighlight: () => void;
  onRefresh: () => Promise<void>;
}

export function CommentsPanel({
  meetingId,
  comments,
  highlightedSegment,
  onClearHighlight,
  onRefresh,
}: CommentsPanelProps) {
  const { showToast } = useToast();
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    setSubmitting(true);
    try {
      await api.createComment(meetingId, {
        segment_id: highlightedSegment?.id ?? null,
        author_name: "Komal Garg",
        content: content.trim(),
        highlight_text: highlightedSegment?.text ?? null,
      });
      setContent("");
      onClearHighlight();
      await onRefresh();
      showToast({ type: "success", title: "Note added" });
    } catch (errObj) {
      showToast({
        type: "error",
        title: "Failed to save note",
        description: errObj instanceof Error ? errObj.message : "Error",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await api.deleteComment(id);
      await onRefresh();
      showToast({ type: "success", title: "Note deleted" });
    } catch {
      showToast({ type: "error", title: "Could not delete note" });
    }
  };

  return (
    <div className="space-y-4">
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
          <MessageSquare className="h-4 w-4 text-brand-600 dark:text-brand-200" />
          Add Meeting Note or Highlight
        </div>

        {highlightedSegment && (
          <div className="mt-2.5 flex items-start justify-between gap-2 rounded-lg border border-brand-200 bg-brand-50/50 p-2.5 text-xs text-slate-700 dark:border-brand-500/40 dark:bg-brand-500/10 dark:text-slate-200">
            <p className="line-clamp-2">
              <span className="font-semibold">{highlightedSegment.speaker_name}:</span>{" "}
              &ldquo;{highlightedSegment.text}&rdquo;
            </p>
            <button
              type="button"
              onClick={onClearHighlight}
              className="shrink-0 text-[11px] font-medium text-brand-700 hover:underline dark:text-brand-200"
            >
              Remove
            </button>
          </div>
        )}

        <div className="mt-3 flex gap-2">
          <input
            type="text"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write a comment or highlight observation..."
            className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
          <button
            type="submit"
            disabled={submitting || !content.trim()}
            className="inline-flex items-center gap-1 rounded-lg bg-brand-600 px-3 py-2 text-xs font-medium text-white hover:bg-brand-700 disabled:opacity-40"
          >
            <Send className="h-3.5 w-3.5" />
            Post
          </button>
        </div>
      </form>

      <div className="space-y-2.5">
        {comments.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-white p-6 text-center text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900">
            No comments yet. Hover any transcript quote and click the comment icon to highlight it.
          </div>
        ) : (
          comments.map((c) => (
            <div
              key={c.id}
              className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {c.author_name}
                  </span>
                  <span className="ml-2 text-[11px] text-slate-400">
                    {formatMeetingDateTime(c.created_at)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(c.id)}
                  aria-label="Delete comment"
                  className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              {c.highlight_text && (
                <blockquote className="mt-2 border-l-2 border-brand-400 pl-2.5 text-xs italic text-slate-500 dark:text-slate-400">
                  &ldquo;{c.highlight_text}&rdquo;
                </blockquote>
              )}
              <p className="mt-2 text-sm text-slate-700 dark:text-slate-200">{c.content}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

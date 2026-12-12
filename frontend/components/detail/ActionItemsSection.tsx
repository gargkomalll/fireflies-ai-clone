"use client";

import React, { useMemo, useState } from "react";
import {
  Calendar,
  CheckCircle2,
  Circle,
  Clock3,
  Pencil,
  Plus,
  Trash2,
  User,
} from "lucide-react";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/useToast";
import type {
  ActionItem,
  ActionPriority,
  ActionStatus,
  Participant,
} from "@/types/meeting";

interface ActionItemsSectionProps {
  meetingId: number;
  items: ActionItem[];
  participants: Participant[];
  onRefresh: () => Promise<void>;
}

const STATUS_META: Record<
  ActionStatus,
  { label: string; badgeClass: string; next: ActionStatus }
> = {
  pending: {
    label: "Pending",
    badgeClass:
      "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800",
    next: "in_progress",
  },
  in_progress: {
    label: "In Progress",
    badgeClass:
      "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800",
    next: "completed",
  },
  completed: {
    label: "Completed",
    badgeClass:
      "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800",
    next: "pending",
  },
};

const PRIORITY_BADGE: Record<ActionPriority, string> = {
  high: "bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300",
  medium: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  low: "bg-slate-50 text-slate-500 dark:bg-slate-800/60 dark:text-slate-400",
};

export function ActionItemsSection({
  meetingId,
  items,
  participants,
  onRefresh,
}: ActionItemsSectionProps) {
  const { showToast } = useToast();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [adding, setAdding] = useState(false);

  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newAssignee, setNewAssignee] = useState("");
  const [newDue, setNewDue] = useState("");
  const [newPriority, setNewPriority] = useState<ActionPriority>("medium");
  const [saving, setSaving] = useState(false);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editAssignee, setEditAssignee] = useState("");
  const [editDue, setEditDue] = useState("");
  const [editPriority, setEditPriority] = useState<ActionPriority>("medium");
  const [editStatus, setEditStatus] = useState<ActionStatus>("pending");

  const filteredItems = useMemo(() => {
    if (statusFilter === "all") return items;
    return items.filter((item) => item.status === statusFilter);
  }, [items, statusFilter]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      showToast({ type: "error", title: "Action item title is required" });
      return;
    }
    setSaving(true);
    try {
      await api.createActionItem(meetingId, {
        title: newTitle.trim(),
        description: newDesc.trim() || undefined,
        assignee_name: newAssignee.trim() || undefined,
        due_date: newDue || null,
        priority: newPriority,
        status: "pending",
      });
      setNewTitle("");
      setNewDesc("");
      setNewAssignee("");
      setNewDue("");
      setNewPriority("medium");
      setAdding(false);
      await onRefresh();
      showToast({ type: "success", title: "Action item added" });
    } catch (errObj) {
      showToast({
        type: "error",
        title: "Could not add action item",
        description: errObj instanceof Error ? errObj.message : "Error",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (item: ActionItem, nextStatus: ActionStatus) => {
    try {
      await api.updateActionItem(item.id, { status: nextStatus });
      await onRefresh();
      showToast({
        type: "success",
        title:
          nextStatus === "completed"
            ? "Action item completed"
            : nextStatus === "pending"
            ? "Action item reopened"
            : "Moved to In Progress",
      });
    } catch (errObj) {
      showToast({
        type: "error",
        title: "Update failed",
        description: errObj instanceof Error ? errObj.message : "Error",
      });
    }
  };

  const startEdit = (item: ActionItem) => {
    setEditingId(item.id);
    setEditTitle(item.title);
    setEditDesc(item.description || "");
    setEditAssignee(item.assignee_name || "");
    setEditDue(item.due_date || "");
    setEditPriority(item.priority);
    setEditStatus(item.status);
  };

  const handleSaveEdit = async (itemId: number) => {
    if (!editTitle.trim()) return;
    try {
      await api.updateActionItem(itemId, {
        title: editTitle.trim(),
        description: editDesc.trim() || undefined,
        assignee_name: editAssignee.trim() || null,
        due_date: editDue || null,
        priority: editPriority,
        status: editStatus,
      });
      setEditingId(null);
      await onRefresh();
      showToast({ type: "success", title: "Action item updated" });
    } catch (errObj) {
      showToast({
        type: "error",
        title: "Update failed",
        description: errObj instanceof Error ? errObj.message : "Error",
      });
    }
  };

  const handleDelete = async (itemId: number) => {
    try {
      await api.deleteActionItem(itemId);
      await onRefresh();
      showToast({ type: "success", title: "Action item deleted" });
    } catch (errObj) {
      showToast({
        type: "error",
        title: "Delete failed",
        description: errObj instanceof Error ? errObj.message : "Error",
      });
    }
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: "all", label: `All (${items.length})` },
            {
              id: "pending",
              label: `Pending (${items.filter((i) => i.status === "pending").length})`,
            },
            {
              id: "in_progress",
              label: `In Progress (${items.filter((i) => i.status === "in_progress").length})`,
            },
            {
              id: "completed",
              label: `Completed (${items.filter((i) => i.status === "completed").length})`,
            },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setStatusFilter(f.id)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                statusFilter === f.id
                  ? "bg-brand-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setAdding((v) => !v)}
          className="inline-flex items-center gap-1 rounded-lg bg-brand-50 px-2.5 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-100 dark:bg-brand-500/20 dark:text-brand-200"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Action Item
        </button>
      </div>

      {/* Add Form */}
      {adding && (
        <form
          onSubmit={handleCreate}
          className="space-y-3 rounded-xl border border-brand-200 bg-white p-4 shadow-sm dark:border-brand-500/40 dark:bg-slate-900"
        >
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Action item title *"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
          <input
            type="text"
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="Optional description or context"
            className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <input
              list="action-assignees"
              value={newAssignee}
              onChange={(e) => setNewAssignee(e.target.value)}
              placeholder="Assignee name"
              className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
            <datalist id="action-assignees">
              {participants.map((p) => (
                <option key={p.id} value={p.name} />
              ))}
            </datalist>
            <input
              type="date"
              value={newDue}
              onChange={(e) => setNewDue(e.target.value)}
              className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
            <select
              value={newPriority}
              onChange={(e) => setNewPriority(e.target.value as ActionPriority)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="high">High Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="low">Low Priority</option>
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAdding(false)}
              className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-brand-700 disabled:opacity-50"
            >
              {saving ? "Adding..." : "Save Item"}
            </button>
          </div>
        </form>
      )}

      {/* List */}
      <div className="space-y-2.5">
        {filteredItems.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
            No action items in this view.
          </div>
        ) : (
          filteredItems.map((item) => {
            const meta = STATUS_META[item.status] || STATUS_META.pending;
            const isEditing = editingId === item.id;

            if (isEditing) {
              return (
                <div
                  key={item.id}
                  className="space-y-2.5 rounded-xl border border-brand-300 bg-white p-3.5 shadow-sm dark:border-brand-500/40 dark:bg-slate-900"
                >
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                  <input
                    type="text"
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                    placeholder="Description"
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    <input
                      type="text"
                      value={editAssignee}
                      onChange={(e) => setEditAssignee(e.target.value)}
                      placeholder="Assignee"
                      className="rounded-lg border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    />
                    <input
                      type="date"
                      value={editDue}
                      onChange={(e) => setEditDue(e.target.value)}
                      className="rounded-lg border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    />
                    <select
                      value={editPriority}
                      onChange={(e) => setEditPriority(e.target.value as ActionPriority)}
                      className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    >
                      <option value="high">High</option>
                      <option value="medium">Medium</option>
                      <option value="low">Low</option>
                    </select>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value as ActionStatus)}
                      className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    >
                      <option value="pending">Pending</option>
                      <option value="in_progress">In Progress</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="rounded-lg px-2.5 py-1 text-xs text-slate-500 hover:bg-slate-100"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSaveEdit(item.id)}
                      className="rounded-lg bg-brand-600 px-3 py-1 text-xs font-medium text-white hover:bg-brand-700"
                    >
                      Save
                    </button>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      handleStatusChange(
                        item,
                        item.status === "completed" ? "pending" : "completed"
                      )
                    }
                    title={
                      item.status === "completed" ? "Reopen action item" : "Mark completed"
                    }
                    className="mt-0.5 shrink-0 text-slate-400 hover:text-emerald-600"
                  >
                    {item.status === "completed" ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    ) : item.status === "in_progress" ? (
                      <Clock3 className="h-5 w-5 text-sky-600" />
                    ) : (
                      <Circle className="h-5 w-5" />
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <p
                        className={`text-sm font-medium ${
                          item.status === "completed"
                            ? "text-slate-400 line-through"
                            : "text-slate-900 dark:text-slate-100"
                        }`}
                      >
                        {item.title}
                      </p>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => startEdit(item)}
                          aria-label="Edit action item"
                          className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          aria-label="Delete action item"
                          className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/30"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {item.description && (
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {item.description}
                      </p>
                    )}

                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleStatusChange(item, meta.next)}
                        title="Click to cycle status"
                        className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${meta.badgeClass}`}
                      >
                        {meta.label}
                      </button>

                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ${
                          PRIORITY_BADGE[item.priority] || PRIORITY_BADGE.medium
                        }`}
                      >
                        {item.priority}
                      </span>

                      {item.assignee_name && (
                        <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                          <User className="h-3 w-3" />
                          {item.assignee_name}
                        </span>
                      )}

                      {item.due_date && (
                        <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                          <Calendar className="h-3 w-3" />
                          {item.due_date}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

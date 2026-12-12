import React from "react";

export function ProgressRing({
  completed,
  total,
  size = 24,
}: {
  completed: number;
  total: number;
  size?: number;
}) {
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
  const r = (size - 4) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;

  return (
    <div
      className="inline-flex items-center gap-1.5 tabular-nums"
      title={`${completed} of ${total} action items completed`}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          className="text-slate-200 dark:text-white/10"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#7C5DFA"
          strokeWidth="2.5"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <span className="text-xs font-medium text-[var(--ff-muted)]">
        {completed}/{total}
      </span>
    </div>
  );
}

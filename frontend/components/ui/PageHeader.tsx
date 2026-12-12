import React from "react";

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 border-b border-[var(--ff-border)] pb-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-[var(--ff-ink)]">
          {title}
        </h2>
        <p className="mt-0.5 text-sm text-[var(--ff-muted)]">{subtitle}</p>
      </div>
      {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
    </div>
  );
}

export interface StatStripItem {
  label: string;
  value: string | number;
  onClick?: () => void;
  active?: boolean;
}

export function StatStrip({ items }: { items: StatStripItem[] }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px] text-[var(--ff-muted)] tabular-nums">
      {items.map((item, idx) => (
        <React.Fragment key={item.label}>
          {idx > 0 && <span aria-hidden="true">·</span>}
          {item.onClick ? (
            <button
              type="button"
              onClick={item.onClick}
              className={`rounded-md px-1.5 py-0.5 font-medium transition-colors ${
                item.active
                  ? "bg-[#7C5DFA]/15 text-[#7C5DFA] dark:text-[#C4B5FD]"
                  : "hover:bg-[var(--ff-section)] hover:text-[var(--ff-ink)]"
              }`}
            >
              <strong className="font-semibold text-[var(--ff-ink)]">{item.value}</strong>{" "}
              {item.label}
            </button>
          ) : (
            <span>
              <strong className="font-semibold text-[var(--ff-ink)]">{item.value}</strong>{" "}
              {item.label}
            </span>
          )}
        </React.Fragment>
      ))}
    </div>
  );
}

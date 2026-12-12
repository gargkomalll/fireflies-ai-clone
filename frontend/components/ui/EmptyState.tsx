import React from "react";
import { FredMascot } from "@/components/landing/FredMascot";

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="ff-section flex flex-col items-center justify-center border-dashed px-6 py-12 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#7C5DFA]/10">
        {icon || <FredMascot size={52} />}
      </div>
      <h3 className="mt-4 text-sm font-semibold text-[var(--ff-ink)]">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-[var(--ff-muted)]">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

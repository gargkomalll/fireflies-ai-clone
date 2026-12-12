import React from "react";
import { getInitials } from "@/lib/format";

export interface AvatarItem {
  id?: number | string;
  name: string;
  avatar_color?: string;
}

export function AvatarStack({
  items,
  max = 4,
}: {
  items: AvatarItem[];
  max?: number;
}) {
  const visible = items.slice(0, max);
  const extra = Math.max(0, items.length - max);

  return (
    <div
      className="flex -space-x-2"
      title={items.map((p) => p.name).join(", ")}
    >
      {visible.map((p, idx) => (
        <div
          key={p.id ?? `${p.name}-${idx}`}
          className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white text-[10px] font-semibold text-white dark:border-[#171738]"
          style={{ backgroundColor: p.avatar_color || "#7C5DFA" }}
        >
          {getInitials(p.name)}
        </div>
      ))}
      {extra > 0 && (
        <div className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-[#F1F2F8] text-[10px] font-semibold text-[#5B6178] dark:border-[#171738] dark:bg-[#11112B] dark:text-slate-300">
          +{extra}
        </div>
      )}
    </div>
  );
}

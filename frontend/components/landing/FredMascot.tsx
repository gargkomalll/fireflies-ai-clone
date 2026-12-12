import React from "react";

export function FirefliesLogoMark({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <rect x="2" y="2" width="10" height="10" rx="2.5" fill="#EC4899" />
      <rect x="15" y="2" width="10" height="10" rx="2.5" fill="#8B5CF6" />
      <rect x="2" y="15" width="10" height="10" rx="2.5" fill="#6C5CE7" />
      <circle cx="20" cy="20" r="5" fill="#A78BFA" />
    </svg>
  );
}

export function FredMascot({
  size = 84,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      className={className}
      aria-label="Fred AI Mascot"
    >
      <defs>
        <linearGradient id="fredHead" x1="20" y1="20" x2="100" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A78BFA" />
          <stop offset="100%" stopColor="#6C5CE7" />
        </linearGradient>
        <linearGradient id="fredBody" x1="35" y1="74" x2="85" y2="115" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7C6FF0" />
          <stop offset="100%" stopColor="#4338CA" />
        </linearGradient>
      </defs>
      {/* Antennae */}
      <path d="M44 26 L36 14" stroke="#A78BFA" strokeWidth="4" strokeLinecap="round" />
      <circle cx="35" cy="13" r="4.5" fill="#C4B5FD" />
      <path d="M76 26 L84 14" stroke="#A78BFA" strokeWidth="4" strokeLinecap="round" />
      <circle cx="85" cy="13" r="4.5" fill="#C4B5FD" />

      {/* Ears */}
      <rect x="16" y="42" width="10" height="18" rx="5" fill="#6C5CE7" />
      <rect x="94" y="42" width="10" height="18" rx="5" fill="#6C5CE7" />

      {/* Head */}
      <rect x="24" y="24" width="72" height="50" rx="24" fill="url(#fredHead)" />

      {/* Visor */}
      <rect x="33" y="34" width="54" height="30" rx="14" fill="#0B0D17" />

      {/* Happy Eyes */}
      <path
        d="M44 48 C44 43, 52 43, 52 48"
        stroke="#FFFFFF"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M68 48 C68 43, 76 43, 76 48"
        stroke="#FFFFFF"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      {/* Smile */}
      <path
        d="M54 55 C57 59, 63 59, 66 55"
        stroke="#C4B5FD"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      {/* Body & Vest */}
      <rect x="38" y="76" width="44" height="34" rx="14" fill="url(#fredBody)" />
      <path d="M47 76 L60 96 L73 76 Z" fill="#E2E8F0" />
      <path d="M38 82 C30 82, 26 90, 30 96" stroke="#8B5CF6" strokeWidth="6" strokeLinecap="round" />
      <path d="M82 82 C90 82, 94 90, 90 96" stroke="#8B5CF6" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}

import React from "react";

export type PlatformName =
  | "zoom"
  | "google_meet"
  | "teams"
  | "gmail"
  | "outlook"
  | "slack"
  | "notion"
  | "hubspot"
  | "salesforce"
  | "linear"
  | "jira"
  | "asana"
  | "greenhouse"
  | "upload"
  | "manual";

export function PlatformIcon({
  platform,
  className = "h-4 w-4",
}: {
  platform: string;
  className?: string;
}) {
  const key = platform.toLowerCase();

  if (key.includes("zoom")) {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-label="Zoom">
        <rect width="24" height="24" rx="6" fill="#2D8CFF" />
        <path d="M5.5 8.5h8.2c1 0 1.8.8 1.8 1.8v4.9c0 .4-.3.8-.8.8H6.5c-1 0-1.8-.8-1.8-1.8V9.3c0-.4.4-.8.8-.8Zm11 2.2 3-2.1c.4-.3 1 0 1 .5v5.8c0 .5-.6.8-1 .5l-3-2.1v-2.6Z" fill="#fff" />
      </svg>
    );
  }
  if (key.includes("meet")) {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-label="Google Meet">
        <rect width="24" height="24" rx="6" fill="#00897B" />
        <path d="M5.5 8.5h7.5c.8 0 1.5.7 1.5 1.5v4c0 .8-.7 1.5-1.5 1.5H5.5c-.8 0-1.5-.7-1.5-1.5v-4c0-.8.7-1.5 1.5-1.5Z" fill="#fff" />
        <path d="M15.5 10.6 19.5 8v8l-4-2.6v-2.8Z" fill="#A7F3D0" />
      </svg>
    );
  }
  if (key.includes("teams")) {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-label="Microsoft Teams">
        <rect width="24" height="24" rx="6" fill="#5059C9" />
        <circle cx="15.5" cy="8.5" r="2" fill="#C7D2FE" />
        <rect x="6" y="8" width="8" height="8" rx="1.5" fill="#fff" />
        <path d="M8.5 10.5h3v1h-1v2.5h-1v-2.5h-1v-1Z" fill="#5059C9" />
      </svg>
    );
  }
  if (key.includes("slack")) {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-label="Slack">
        <rect width="24" height="24" rx="6" fill="#4A154B" />
        <rect x="6" y="10" width="5" height="2" rx="1" fill="#36C5F0" />
        <rect x="10" y="6" width="2" height="5" rx="1" fill="#2EB67D" />
        <rect x="13" y="12" width="5" height="2" rx="1" fill="#ECB22E" />
        <rect x="12" y="13" width="2" height="5" rx="1" fill="#E01E5A" />
      </svg>
    );
  }
  if (key.includes("notion")) {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-label="Notion">
        <rect width="24" height="24" rx="6" fill="#191919" />
        <path d="M7 7h3l4.5 6.8V7H17v10h-2.8L9.5 10V17H7V7Z" fill="#fff" />
      </svg>
    );
  }
  if (key.includes("gmail")) {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-label="Gmail">
        <rect width="24" height="24" rx="6" fill="#EA4335" />
        <path d="M5.5 8.5 12 13l6.5-4.5V16h-13V8.5Z" fill="#fff" />
      </svg>
    );
  }
  if (key.includes("outlook")) {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-label="Outlook">
        <rect width="24" height="24" rx="6" fill="#0078D4" />
        <rect x="6" y="7" width="12" height="10" rx="1.5" fill="#fff" />
        <path d="M6 8.5 12 12.5 18 8.5" stroke="#0078D4" strokeWidth="1.5" fill="none" />
      </svg>
    );
  }
  if (key.includes("hubspot")) {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-label="HubSpot">
        <rect width="24" height="24" rx="6" fill="#FF7A59" />
        <circle cx="12" cy="12" r="3.2" stroke="#fff" strokeWidth="2" fill="none" />
        <circle cx="16.5" cy="7.5" r="1.5" fill="#fff" />
        <circle cx="7.5" cy="16.5" r="1.5" fill="#fff" />
      </svg>
    );
  }
  if (key.includes("salesforce")) {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-label="Salesforce">
        <rect width="24" height="24" rx="6" fill="#00A1E0" />
        <path d="M8.5 15.5a3 3 0 0 1-.4-5.9 3.6 3.6 0 0 1 6.8-.9 2.7 2.7 0 0 1 1.1 5.2H8.5v1.6Z" fill="#fff" />
      </svg>
    );
  }
  if (key.includes("linear")) {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-label="Linear">
        <rect width="24" height="24" rx="6" fill="#5E6AD2" />
        <path d="M6 14 14 6M7 17 17 7M10 18 18 10" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  if (key.includes("jira")) {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-label="Jira">
        <rect width="24" height="24" rx="6" fill="#0052CC" />
        <path d="M12 6 17 11 12 16 7 11 12 6Z" fill="#fff" />
      </svg>
    );
  }
  if (key.includes("asana")) {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-label="Asana">
        <rect width="24" height="24" rx="6" fill="#F06A6A" />
        <circle cx="12" cy="8.5" r="2.2" fill="#fff" />
        <circle cx="8" cy="15" r="2.2" fill="#fff" />
        <circle cx="16" cy="15" r="2.2" fill="#fff" />
      </svg>
    );
  }
  if (key.includes("greenhouse")) {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-label="Greenhouse">
        <rect width="24" height="24" rx="6" fill="#008561" />
        <circle cx="12" cy="12" r="4.5" stroke="#fff" strokeWidth="2" fill="none" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" className={className} aria-label="Transcript">
      <rect width="24" height="24" rx="6" fill="#7C5DFA" />
      <path d="M7.5 8.5h9M7.5 12h9M7.5 15.5h5.5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

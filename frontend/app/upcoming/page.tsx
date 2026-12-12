import { ComingSoonPage } from "@/components/layout/ComingSoonPage";

export default function UpcomingPage() {
  return (
    <ComingSoonPage
      title="Upcoming Meetings"
      headline="Calendar Sync & Auto-Join Bot"
      description="Connect Google Calendar or Microsoft Outlook so Fred Notetaker automatically joins Zoom, Google Meet, and Teams calls on your schedule."
      highlights={[
        "Two-way Google & Outlook Calendar synchronization",
        "Per-meeting toggle for Fred Notetaker auto-join",
        "Pre-meeting agenda briefs and participant prep",
        "Live bot attendance rules (external vs internal calls)",
      ]}
    />
  );
}

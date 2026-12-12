import { ComingSoonPage } from "@/components/layout/ComingSoonPage";

export default function IntegrationsPage() {
  return (
    <ComingSoonPage
      title="Integrations"
      headline="CRM, Project Management & Calendar Apps"
      description="Push action items and AI summaries directly into your team's existing tools without manual copy-pasting."
      highlights={[
        "Zoom, Google Meet & Microsoft Teams live bots",
        "HubSpot & Salesforce automatic call logging",
        "Jira, Linear & Asana action-item sync",
        "Slack & Notion instant post-meeting digests",
      ]}
    />
  );
}

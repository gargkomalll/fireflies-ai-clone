import { ComingSoonPage } from "@/components/layout/ComingSoonPage";

export default function SettingsPage() {
  return (
    <ComingSoonPage
      title="Settings"
      headline="Workspace, Auth & Notetaker Preferences"
      description="This demo runs with a pre-authenticated workspace profile (Komal Garg). Full SSO, RBAC, and billing settings are slated for future releases."
      highlights={[
        "Workspace SSO (Google Workspace, Okta SAML)",
        "Custom AI summary templates & prompt presets",
        "Data retention policies and team seat management",
        "Webhook endpoints & developer API keys",
      ]}
    />
  );
}

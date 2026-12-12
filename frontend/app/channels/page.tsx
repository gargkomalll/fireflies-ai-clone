import { ComingSoonPage } from "@/components/layout/ComingSoonPage";

export default function ChannelsPage() {
  return (
    <ComingSoonPage
      title="Channels"
      headline="Topic & Team Channels"
      description="Automatically route meeting notes into organized team channels based on title keywords, tags, or participants."
      highlights={[
        "Auto-routing rules for #product, #engineering, #sales",
        "Channel-level permissions and digest subscriptions",
        "Cross-channel analytics and topic trend charts",
        "Workspace-wide collaboration threads",
      ]}
    />
  );
}

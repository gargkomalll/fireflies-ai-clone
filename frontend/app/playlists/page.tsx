import { ComingSoonPage } from "@/components/layout/ComingSoonPage";

export default function PlaylistsPage() {
  return (
    <ComingSoonPage
      title="Playlists"
      headline="Curated Soundbites & Highlight Reels"
      description="Bundle key customer quotes, design critiques, and product decisions into shareable playlists for async team reviews."
      highlights={[
        "Clip timestamped transcript moments into soundbites",
        "Cross-meeting highlight reels for stakeholder updates",
        "Role-based sharing links and embeddable players",
        "Customer feedback collections by feature area",
      ]}
    />
  );
}

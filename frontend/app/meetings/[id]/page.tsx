import React, { Suspense } from "react";
import { MeetingDetailView } from "@/components/detail/MeetingDetailView";

export default async function MeetingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const numericId = Number(id);

  return (
    <Suspense fallback={<div className="p-8 text-sm text-slate-500">Loading meeting...</div>}>
      <MeetingDetailView meetingId={numericId} />
    </Suspense>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function CancelMeetingButton({ meetingId }: { meetingId: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function cancel() {
    setPending(true);
    await fetch(`/api/meetings/${meetingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "cancelled" })
    });
    setPending(false);
    router.refresh();
  }

  return (
    <Button size="sm" variant="outline" onClick={cancel} disabled={pending}>
      {pending ? "Cancelling..." : "Cancel"}
    </Button>
  );
}

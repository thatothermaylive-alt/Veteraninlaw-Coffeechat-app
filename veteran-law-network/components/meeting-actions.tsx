"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function MeetingActions({ meetingId }: { meetingId: string }) {
  const router = useRouter();
  const [pending, setPending] = useState<string | null>(null);
  const [meetingUrl, setMeetingUrl] = useState("");

  async function update(status: "approved" | "declined") {
    setPending(status);
    await fetch(`/api/meetings/${meetingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, meetingUrl: meetingUrl || null })
    });
    setPending(null);
    router.refresh();
  }

  return (
    <div className="mt-4 space-y-3">
      <input
        value={meetingUrl}
        onChange={(event) => setMeetingUrl(event.target.value)}
        placeholder="Optional video meeting URL"
        className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
        aria-label="Optional video meeting URL"
      />
      <div className="flex gap-2">
      <Button size="sm" onClick={() => update("approved")} disabled={Boolean(pending)}>
        {pending === "approved" ? "Approving..." : "Approve"}
      </Button>
      <Button size="sm" variant="outline" onClick={() => update("declined")} disabled={Boolean(pending)}>
        {pending === "declined" ? "Declining..." : "Decline"}
      </Button>
      </div>
    </div>
  );
}

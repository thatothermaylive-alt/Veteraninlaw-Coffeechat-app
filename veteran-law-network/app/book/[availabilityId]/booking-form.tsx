"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

type BookingSlot = {
  id: string;
  starts_at: string;
  mentor_id: string;
  mentor: {
    profile?: { full_name: string };
    title: string;
    employer: string;
  };
};

export function BookingForm({ slot }: { slot: BookingSlot }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(formData: FormData) {
    setPending(true);
    setError(null);
    const response = await fetch("/api/meetings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mentorId: slot.mentor_id,
        availabilityId: slot.id,
        note: formData.get("note")
      })
    });

    if (!response.ok) {
      const data = await response.json();
      setError(data.error ?? "Unable to request this meeting.");
      setPending(false);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <section className="container flex min-h-[calc(100vh-4rem)] items-center justify-center py-12">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle className="font-serif text-2xl text-primary">Request a coffee chat</CardTitle>
          <CardDescription>
            {slot.mentor.profile?.full_name} · {slot.mentor.title}, {slot.mentor.employer}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="mb-6 rounded-md bg-muted p-4 font-medium text-primary">
            {new Intl.DateTimeFormat("en", { dateStyle: "full", timeStyle: "short" }).format(new Date(slot.starts_at))}
          </p>
          <form action={submit} className="space-y-4">
            {error ? <p className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">{error}</p> : null}
            <Textarea name="note" placeholder="Share your goals for the conversation." maxLength={1000} />
            <Button disabled={pending}>{pending ? "Requesting..." : "Request Meeting"}</Button>
          </form>
        </CardContent>
      </Card>
    </section>
  );
}

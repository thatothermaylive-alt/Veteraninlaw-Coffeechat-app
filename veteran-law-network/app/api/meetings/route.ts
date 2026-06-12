import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const createMeetingSchema = z.object({
  mentorId: z.string().uuid(),
  availabilityId: z.string().uuid(),
  note: z.string().max(1000).optional()
});

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const body = createMeetingSchema.safeParse(await request.json());
  if (!body.success) {
    return NextResponse.json({ error: "Invalid meeting request." }, { status: 400 });
  }

  const { data: mentee } = await supabase
    .from("mentee_profiles")
    .select("id")
    .eq("profile_id", user.id)
    .single();

  if (!mentee) {
    return NextResponse.json({ error: "Only mentees can request meetings." }, { status: 403 });
  }

  const { data: slot } = await supabase
    .from("availability")
    .select("id, mentor_id, starts_at, ends_at, is_booked")
    .eq("id", body.data.availabilityId)
    .eq("mentor_id", body.data.mentorId)
    .eq("is_booked", false)
    .single();

  if (!slot) {
    return NextResponse.json({ error: "This time is no longer available." }, { status: 409 });
  }

  const { data, error } = await supabase.rpc("request_meeting", {
    p_mentor_id: body.data.mentorId,
    p_mentee_id: mentee.id,
    p_availability_id: slot.id,
    p_note: body.data.note ?? null
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 409 });
  }

  return NextResponse.json({ meetingId: data }, { status: 201 });
}

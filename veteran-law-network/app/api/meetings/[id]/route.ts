import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const updateSchema = z.object({
  status: z.enum(["approved", "declined", "cancelled"]),
  meetingUrl: z.string().url().optional().nullable()
});

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const body = updateSchema.safeParse(await request.json());
  if (!body.success) {
    return NextResponse.json({ error: "Invalid update." }, { status: 400 });
  }

  const { id } = await params;
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role === "mentee" && body.data.status !== "cancelled") {
    return NextResponse.json({ error: "Mentees can only cancel meetings." }, { status: 403 });
  }

  if (profile?.role === "mentor" && body.data.status === "cancelled") {
    return NextResponse.json({ error: "Mentors can approve or decline requests." }, { status: 403 });
  }

  const { data, error } = await supabase
    .from("meetings")
    .update({
      status: body.data.status,
      meeting_url: body.data.meetingUrl ?? null
    })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ meeting: data });
}

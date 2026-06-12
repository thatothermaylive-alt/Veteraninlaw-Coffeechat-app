import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireProfile } from "@/lib/auth";
import { BookingForm } from "./booking-form";

export default async function BookMeetingPage({
  params
}: {
  params: Promise<{ availabilityId: string }>;
}) {
  const profile = await requireProfile(["mentee", "admin"]);
  if (profile.role === "admin") redirect("/admin");

  const { availabilityId } = await params;
  const supabase = await createClient();
  const { data: slot } = await supabase
    .from("availability")
    .select("*, mentor:mentor_profiles(*, profile:profiles(*))")
    .eq("id", availabilityId)
    .eq("is_booked", false)
    .single();

  if (!slot) notFound();

  return <BookingForm slot={slot} />;
}

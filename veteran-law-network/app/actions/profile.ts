"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function saveMentorProfile(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const payload = {
    profile_id: user.id,
    headshot_url: String(formData.get("headshot_url") || ""),
    branch_of_service: String(formData.get("branch_of_service")),
    years_served: Number(formData.get("years_served")),
    law_school: String(formData.get("law_school")),
    graduation_year: Number(formData.get("graduation_year")),
    employer: String(formData.get("employer")),
    title: String(formData.get("title")),
    practice_area: String(formData.get("practice_area")),
    linkedin_url: String(formData.get("linkedin_url") || ""),
    biography: String(formData.get("biography")),
    years_experience: Number(formData.get("years_experience"))
  };

  await supabase.from("mentor_profiles").upsert(payload, { onConflict: "profile_id" });
  revalidatePath("/dashboard");
  redirect("/dashboard");
}

export async function saveMenteeProfile(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  await supabase.from("mentee_profiles").upsert(
    {
      profile_id: user.id,
      branch_of_service: String(formData.get("branch_of_service")),
      current_school: String(formData.get("current_school")),
      graduation_year: Number(formData.get("graduation_year") || 0) || null,
      career_goals: String(formData.get("career_goals")),
      biography: String(formData.get("biography"))
    },
    { onConflict: "profile_id" }
  );

  revalidatePath("/dashboard");
  redirect("/dashboard");
}

export async function createAvailability(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: mentor } = await supabase
    .from("mentor_profiles")
    .select("id")
    .eq("profile_id", user.id)
    .single();

  if (!mentor) redirect("/dashboard?error=complete-profile");

  const startsAt = new Date(String(formData.get("starts_at")));
  const endsAt = new Date(startsAt.getTime() + 30 * 60 * 1000);

  await supabase.from("availability").insert({
    mentor_id: mentor.id,
    starts_at: startsAt.toISOString(),
    ends_at: endsAt.toISOString()
  });

  revalidatePath("/dashboard");
}

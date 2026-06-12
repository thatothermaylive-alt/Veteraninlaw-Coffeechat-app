import { redirect } from "next/navigation";
import { requireProfile } from "@/lib/auth";

export default async function DashboardRouter() {
  const profile = await requireProfile();

  if (profile.role === "mentor") redirect("/dashboard/mentor");
  if (profile.role === "admin") redirect("/admin");
  redirect("/dashboard/mentee");
}

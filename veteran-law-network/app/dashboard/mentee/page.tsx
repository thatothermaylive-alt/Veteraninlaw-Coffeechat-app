import Link from "next/link";
import { saveMenteeProfile } from "@/app/actions/profile";
import { CancelMeetingButton } from "@/components/cancel-meeting-button";
import { Field } from "@/components/field";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { branches } from "@/lib/constants";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

type MenteeMeetingRow = {
  id: string;
  starts_at: string;
  status: "pending" | "approved" | "declined" | "cancelled";
  meeting_url: string | null;
  mentor?: {
    title: string;
    employer: string;
    profile?: {
      full_name: string;
    };
  };
};

export default async function MenteeDashboardPage() {
  const profile = await requireProfile(["mentee"]);
  const supabase = await createClient();
  const { data: mentee } = await supabase
    .from("mentee_profiles")
    .select("*")
    .eq("profile_id", profile.id)
    .single();

  const { data: meetings } = mentee
    ? await supabase
        .from("meetings")
        .select("*, mentor:mentor_profiles(*, profile:profiles(*))")
        .eq("mentee_id", mentee.id)
        .order("starts_at")
    : { data: [] };

  return (
    <section className="container grid gap-8 py-10 lg:grid-cols-[1fr_420px]">
      <Card>
        <CardHeader>
          <CardTitle className="font-serif text-2xl text-primary">Mentee profile</CardTitle>
          <CardDescription>Help mentors understand your military background and legal career goals.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={saveMenteeProfile} className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="branch_of_service">Branch of Service</Label>
              <select id="branch_of_service" name="branch_of_service" defaultValue={mentee?.branch_of_service ?? branches[0]} required className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                {branches.map((branch) => <option key={branch}>{branch}</option>)}
              </select>
            </div>
            <Field label="Current School" name="current_school" defaultValue={mentee?.current_school ?? ""} required />
            <Field label="Graduation Year" name="graduation_year" type="number" min="1900" defaultValue={mentee?.graduation_year ?? ""} />
            <Field label="Career Goals" name="career_goals" defaultValue={mentee?.career_goals ?? ""} required />
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="biography">Biography</Label>
              <Textarea id="biography" name="biography" defaultValue={mentee?.biography ?? ""} required />
            </div>
            <Button className="md:col-span-2">Save Mentee Profile</Button>
          </form>
        </CardContent>
      </Card>
      <aside className="space-y-8">
        <Card>
          <CardHeader>
            <CardTitle>Upcoming meetings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {meetings?.length ? (meetings as MenteeMeetingRow[]).map((meeting) => (
              <div key={meeting.id} className="rounded-md border p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{meeting.mentor?.profile?.full_name ?? "Mentor"}</p>
                    <p className="text-sm text-muted-foreground">{meeting.mentor?.title}, {meeting.mentor?.employer}</p>
                  </div>
                  <Badge variant={meeting.status === "approved" ? "success" : meeting.status === "pending" ? "warning" : "outline"}>{meeting.status}</Badge>
                </div>
                <p className="mt-3 text-sm text-muted-foreground">{new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(meeting.starts_at))}</p>
                {meeting.meeting_url && meeting.status === "approved" ? (
                  <Button asChild size="sm" className="mt-4"><a href={meeting.meeting_url}>Join Meeting</a></Button>
                ) : null}
                {meeting.status === "pending" || meeting.status === "approved" ? (
                  <div className="mt-4">
                    <CancelMeetingButton meetingId={meeting.id} />
                  </div>
                ) : null}
              </div>
            )) : (
              <div className="space-y-4 text-sm text-muted-foreground">
                <p>No meetings requested yet.</p>
                <Button asChild><Link href="/mentors">Browse Mentors</Link></Button>
              </div>
            )}
          </CardContent>
        </Card>
      </aside>
    </section>
  );
}

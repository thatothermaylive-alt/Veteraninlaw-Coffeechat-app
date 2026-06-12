import { createAvailability, saveMentorProfile } from "@/app/actions/profile";
import { Field } from "@/components/field";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { MeetingActions } from "@/components/meeting-actions";
import { Textarea } from "@/components/ui/textarea";
import { branches, practiceAreas } from "@/lib/constants";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

type MentorMeetingRow = {
  id: string;
  starts_at: string;
  status: "pending" | "approved" | "declined" | "cancelled";
  mentee_note: string | null;
  mentee?: {
    profile?: {
      full_name: string;
    };
  };
};

type AvailabilityRow = {
  id: string;
  starts_at: string;
  is_booked: boolean;
};

export default async function MentorDashboardPage() {
  const profile = await requireProfile(["mentor"]);
  const supabase = await createClient();
  const { data: mentor } = await supabase
    .from("mentor_profiles")
    .select("*")
    .eq("profile_id", profile.id)
    .single();

  const { data: meetings } = mentor
    ? await supabase
        .from("meetings")
        .select("*, mentee:mentee_profiles(*, profile:profiles(*))")
        .eq("mentor_id", mentor.id)
        .order("starts_at")
    : { data: [] };

  const { data: slots } = mentor
    ? await supabase
        .from("availability")
        .select("*")
        .eq("mentor_id", mentor.id)
        .gte("starts_at", new Date().toISOString())
        .order("starts_at")
    : { data: [] };

  return (
    <section className="container grid gap-8 py-10 lg:grid-cols-[1fr_380px]">
      <div className="space-y-8">
        <Card>
          <CardHeader>
            <CardTitle className="font-serif text-2xl text-primary">Mentor profile</CardTitle>
            <CardDescription>Complete the profile mentees use to evaluate coffee chat requests.</CardDescription>
          </CardHeader>
          <CardContent>
            <form action={saveMentorProfile} className="grid gap-4 md:grid-cols-2">
              <Field label="Headshot URL" name="headshot_url" defaultValue={mentor?.headshot_url ?? ""} />
              <Field label="LinkedIn URL" name="linkedin_url" type="url" defaultValue={mentor?.linkedin_url ?? ""} />
              <Select label="Branch of Service" name="branch_of_service" options={branches} value={mentor?.branch_of_service} />
              <Field label="Years Served" name="years_served" type="number" min="0" defaultValue={mentor?.years_served ?? ""} required />
              <Field label="Law School" name="law_school" defaultValue={mentor?.law_school ?? ""} required />
              <Field label="Graduation Year" name="graduation_year" type="number" min="1900" defaultValue={mentor?.graduation_year ?? ""} required />
              <Field label="Employer" name="employer" defaultValue={mentor?.employer ?? ""} required />
              <Field label="Title" name="title" defaultValue={mentor?.title ?? ""} required />
              <Select label="Practice Area" name="practice_area" options={practiceAreas} value={mentor?.practice_area} />
              <Field label="Years of Experience" name="years_experience" type="number" min="0" defaultValue={mentor?.years_experience ?? ""} required />
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="biography">Biography</Label>
                <Textarea id="biography" name="biography" defaultValue={mentor?.biography ?? ""} required />
              </div>
              <Button className="md:col-span-2">Save Mentor Profile</Button>
            </form>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Meeting requests</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {meetings?.length ? (meetings as MentorMeetingRow[]).map((meeting) => <MeetingRow key={meeting.id} meeting={meeting} />) : <p className="text-sm text-muted-foreground">No requests yet.</p>}
          </CardContent>
        </Card>
      </div>
      <aside className="space-y-8">
        <Card>
          <CardHeader>
            <CardTitle>Create availability</CardTitle>
            <CardDescription>Each slot is exactly 30 minutes.</CardDescription>
          </CardHeader>
          <CardContent>
            <form action={createAvailability} className="space-y-4">
              <Field label="Start time" name="starts_at" type="datetime-local" required />
              <Button className="w-full">Add Slot</Button>
            </form>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Upcoming slots</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {slots?.length ? (slots as AvailabilityRow[]).map((slot) => (
              <div key={slot.id} className="rounded-md border p-3 text-sm">
                <p className="font-medium">{new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(slot.starts_at))}</p>
                <Badge className="mt-2" variant={slot.is_booked ? "warning" : "success"}>{slot.is_booked ? "Booked" : "Open"}</Badge>
              </div>
            )) : <p className="text-sm text-muted-foreground">No upcoming availability.</p>}
          </CardContent>
        </Card>
      </aside>
    </section>
  );
}

function Select({ label, name, options, value }: { label: string; name: string; options: readonly string[]; value?: string }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={name}>{label}</Label>
      <select id={name} name={name} defaultValue={value ?? options[0]} required className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
        {options.map((option) => <option key={option}>{option}</option>)}
      </select>
    </div>
  );
}

function MeetingRow({ meeting }: { meeting: MentorMeetingRow }) {
  return (
    <div className="rounded-md border p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-semibold">{meeting.mentee?.profile?.full_name ?? "Mentee"}</p>
          <p className="text-sm text-muted-foreground">{new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(meeting.starts_at))}</p>
        </div>
        <Badge variant={meeting.status === "approved" ? "success" : meeting.status === "pending" ? "warning" : "outline"}>{meeting.status}</Badge>
      </div>
      {meeting.mentee_note ? <p className="mt-3 text-sm leading-6 text-muted-foreground">{meeting.mentee_note}</p> : null}
      {meeting.status === "pending" ? <MeetingActions meetingId={meeting.id} /> : null}
    </div>
  );
}

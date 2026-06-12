import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

type AdminMeetingRow = {
  id: string;
  starts_at: string;
  status: "pending" | "approved" | "declined" | "cancelled";
  mentor?: { profile?: { full_name: string } };
  mentee?: { profile?: { full_name: string } };
};

export default async function AdminDashboardPage() {
  await requireProfile(["admin"]);
  const supabase = await createClient();

  const [{ count: profiles }, { count: mentors }, { count: mentees }, { data: meetings }] =
    await Promise.all([
      supabase.from("profiles").select("*", { count: "exact", head: true }),
      supabase.from("mentor_profiles").select("*", { count: "exact", head: true }),
      supabase.from("mentee_profiles").select("*", { count: "exact", head: true }),
      supabase
        .from("meetings")
        .select("*, mentor:mentor_profiles(profile:profiles(full_name)), mentee:mentee_profiles(profile:profiles(full_name))")
        .order("created_at", { ascending: false })
        .limit(20)
    ]);

  return (
    <section className="container py-10">
      <h1 className="font-serif text-3xl font-bold text-primary">Admin dashboard</h1>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <Metric label="Profiles" value={profiles ?? 0} />
        <Metric label="Mentors" value={mentors ?? 0} />
        <Metric label="Mentees" value={mentees ?? 0} />
      </div>
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Recent meeting activity</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {meetings?.length ? (meetings as AdminMeetingRow[]).map((meeting) => (
            <div key={meeting.id} className="grid gap-2 rounded-md border p-4 md:grid-cols-[1fr_auto]">
              <div>
                <p className="font-medium">
                  {meeting.mentee?.profile?.full_name ?? "Mentee"} with {meeting.mentor?.profile?.full_name ?? "Mentor"}
                </p>
                <p className="text-sm text-muted-foreground">{new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(meeting.starts_at))}</p>
              </div>
              <Badge variant={meeting.status === "approved" ? "success" : meeting.status === "pending" ? "warning" : "outline"}>{meeting.status}</Badge>
            </div>
          )) : <p className="text-sm text-muted-foreground">No meetings yet.</p>}
        </CardContent>
      </Card>
    </section>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <Card>
      <CardContent className="p-6">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <p className="mt-2 text-3xl font-bold text-primary">{value}</p>
      </CardContent>
    </Card>
  );
}

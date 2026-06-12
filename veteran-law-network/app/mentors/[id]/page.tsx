import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, ExternalLink, GraduationCap } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";
import { initials } from "@/lib/utils";
import type { AvailabilitySlot, Mentor } from "@/lib/types";

export default async function MentorProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: mentor } = await supabase
    .from("public_mentor_profiles")
    .select("*")
    .eq("id", id)
    .single();

  if (!mentor) notFound();

  const { data: slots } = await supabase
    .from("availability")
    .select("*")
    .eq("mentor_id", id)
    .eq("is_booked", false)
    .gte("starts_at", new Date().toISOString())
    .order("starts_at")
    .limit(6);

  const typedMentor = {
    ...(mentor as Mentor & { full_name: string }),
    profile: {
      id: mentor.profile_id,
      role: "mentor" as const,
      full_name: mentor.full_name,
      created_at: mentor.created_at
    }
  };
  const name = typedMentor.profile?.full_name ?? "Mentor";

  return (
    <section className="container py-10">
      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <Avatar className="h-24 w-24">
              <AvatarImage src={typedMentor.headshot_url ?? undefined} alt="" />
              <AvatarFallback className="text-xl">{initials(name)}</AvatarFallback>
            </Avatar>
            <div>
              <h1 className="font-serif text-3xl font-bold text-primary">{name}</h1>
              <p className="mt-2 text-lg text-muted-foreground">
                {typedMentor.title}, {typedMentor.employer}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Badge variant="secondary">{typedMentor.practice_area}</Badge>
                <Badge variant="outline">{typedMentor.branch_of_service}</Badge>
              </div>
            </div>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <Info label="Service" value={`${typedMentor.years_served} years served`} />
            <Info label="Experience" value={`${typedMentor.years_experience} years`} />
            <Info label="Graduation" value={`${typedMentor.graduation_year}`} />
          </div>
          <Card className="mt-8">
            <CardHeader>
              <CardTitle>Biography</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-line leading-7 text-muted-foreground">{typedMentor.biography}</p>
              <div className="mt-6 flex flex-wrap gap-4 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-2">
                  <GraduationCap className="h-4 w-4" aria-hidden="true" />
                  {typedMentor.law_school}
                </span>
                {typedMentor.linkedin_url ? (
                  <a className="inline-flex items-center gap-2 text-primary underline-offset-4 hover:underline" href={typedMentor.linkedin_url} target="_blank" rel="noreferrer">
                    LinkedIn <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                ) : null}
              </div>
            </CardContent>
          </Card>
        </div>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" aria-hidden="true" />
              Available coffee chats
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {(slots as AvailabilitySlot[] | null)?.length ? (
              (slots as AvailabilitySlot[]).map((slot) => (
                <Button key={slot.id} asChild variant="outline" className="h-auto w-full justify-between py-3">
                  <Link href={`/book/${slot.id}`}>
                    <span>{new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(slot.starts_at))}</span>
                  </Link>
                </Button>
              ))
            ) : (
              <p className="text-sm leading-6 text-muted-foreground">No open times are currently posted.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border bg-muted p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">{label}</p>
      <p className="mt-2 font-semibold text-primary">{value}</p>
    </div>
  );
}

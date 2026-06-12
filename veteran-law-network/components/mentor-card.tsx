import Link from "next/link";
import { Briefcase, GraduationCap, MapPinned } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { initials } from "@/lib/utils";
import type { Mentor } from "@/lib/types";

export function MentorCard({ mentor }: { mentor: Mentor }) {
  const name = mentor.profile?.full_name ?? "Mentor";

  return (
    <Card className="h-full">
      <CardContent className="flex h-full flex-col gap-5 p-5">
        <div className="flex items-start gap-4">
          <Avatar className="h-14 w-14">
            <AvatarImage src={mentor.headshot_url ?? undefined} alt="" />
            <AvatarFallback>{initials(name)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <h2 className="text-lg font-semibold">{name}</h2>
            <p className="text-sm text-muted-foreground">
              {mentor.title}, {mentor.employer}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary">{mentor.practice_area}</Badge>
          <Badge variant="outline">{mentor.branch_of_service}</Badge>
        </div>
        <dl className="grid gap-2 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Briefcase className="h-4 w-4" aria-hidden="true" />
            <span>{mentor.years_experience} years legal experience</span>
          </div>
          <div className="flex items-center gap-2">
            <GraduationCap className="h-4 w-4" aria-hidden="true" />
            <span>
              {mentor.law_school}, {mentor.graduation_year}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <MapPinned className="h-4 w-4" aria-hidden="true" />
            <span>{mentor.years_served} years served</span>
          </div>
        </dl>
        <p className="line-clamp-3 text-sm leading-6 text-muted-foreground">{mentor.biography}</p>
        <Button asChild className="mt-auto">
          <Link href={`/mentors/${mentor.id}`}>View Profile</Link>
        </Button>
      </CardContent>
    </Card>
  );
}

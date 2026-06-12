import { MentorCard } from "@/components/mentor-card";
import { Button } from "@/components/ui/button";
import { branches, practiceAreas } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";

type PublicMentorRow = {
  id: string;
  profile_id: string;
  full_name: string;
  headshot_url: string | null;
  branch_of_service: string;
  years_served: number;
  law_school: string;
  graduation_year: number;
  employer: string;
  title: string;
  practice_area: string;
  linkedin_url: string | null;
  biography: string;
  years_experience: number;
  created_at: string;
};

export default async function MentorsPage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const params = await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from("public_mentor_profiles")
    .select("*")
    .order("created_at", { ascending: false });

  if (params.practice_area) query = query.eq("practice_area", params.practice_area);
  if (params.branch) query = query.eq("branch_of_service", params.branch);
  if (params.law_school) query = query.ilike("law_school", `%${params.law_school}%`);
  if (params.experience) query = query.gte("years_experience", Number(params.experience));

  const { data: mentors } = await query;

  return (
    <section className="container py-10">
      <div className="mb-8 max-w-3xl">
        <h1 className="font-serif text-3xl font-bold text-primary">Browse mentors</h1>
        <p className="mt-3 text-muted-foreground">
          Filter veteran attorneys by practice background, branch of service, law school, and legal experience.
        </p>
      </div>
      <form className="mb-8 grid gap-4 rounded-lg border bg-white p-4 md:grid-cols-5" role="search">
        <select name="practice_area" defaultValue={params.practice_area ?? ""} className="h-10 rounded-md border border-input bg-background px-3 text-sm" aria-label="Practice area">
          <option value="">Practice area</option>
          {practiceAreas.map((area) => <option key={area}>{area}</option>)}
        </select>
        <select name="branch" defaultValue={params.branch ?? ""} className="h-10 rounded-md border border-input bg-background px-3 text-sm" aria-label="Branch of service">
          <option value="">Branch</option>
          {branches.map((branch) => <option key={branch}>{branch}</option>)}
        </select>
        <input name="law_school" defaultValue={params.law_school ?? ""} placeholder="Law school" className="h-10 rounded-md border border-input bg-background px-3 text-sm" />
        <select name="experience" defaultValue={params.experience ?? ""} className="h-10 rounded-md border border-input bg-background px-3 text-sm" aria-label="Years of legal experience">
          <option value="">Experience</option>
          <option value="3">3+ years</option>
          <option value="5">5+ years</option>
          <option value="10">10+ years</option>
          <option value="15">15+ years</option>
        </select>
        <Button type="submit">Search</Button>
      </form>
      {mentors?.length ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {(mentors as PublicMentorRow[]).map((mentor) => (
            <MentorCard
              key={mentor.id}
              mentor={{
                ...mentor,
                profile: {
                  id: mentor.profile_id,
                  role: "mentor",
                  full_name: mentor.full_name,
                  created_at: mentor.created_at
                }
              }}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-lg border bg-muted p-8 text-center text-muted-foreground">
          No mentors match those filters yet.
        </div>
      )}
    </section>
  );
}

export type UserRole = "mentor" | "mentee" | "admin";

export type Profile = {
  id: string;
  role: UserRole;
  email?: string;
  full_name: string;
  created_at: string;
};

export type Mentor = {
  id: string;
  profile_id: string;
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
  profile?: Profile;
};

export type Mentee = {
  id: string;
  profile_id: string;
  branch_of_service: string;
  current_school: string;
  graduation_year: number | null;
  career_goals: string;
  biography: string;
};

export type AvailabilitySlot = {
  id: string;
  mentor_id: string;
  starts_at: string;
  ends_at: string;
  is_booked: boolean;
};

export type Meeting = {
  id: string;
  mentor_id: string;
  mentee_id: string;
  availability_id: string;
  starts_at: string;
  ends_at: string;
  status: "pending" | "approved" | "declined" | "cancelled";
  meeting_url: string | null;
  mentee_note: string | null;
  created_at: string;
};

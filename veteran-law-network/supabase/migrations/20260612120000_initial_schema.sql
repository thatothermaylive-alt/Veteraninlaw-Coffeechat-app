create extension if not exists "pgcrypto";

create type public.user_role as enum ('mentor', 'mentee', 'admin');
create type public.meeting_status as enum ('pending', 'approved', 'declined', 'cancelled');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role public.user_role not null,
  email text not null unique,
  full_name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.mentor_profiles (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null unique references public.profiles(id) on delete cascade,
  headshot_url text,
  branch_of_service text not null,
  years_served int not null check (years_served >= 0),
  law_school text not null,
  graduation_year int not null check (graduation_year between 1900 and 2200),
  employer text not null,
  title text not null,
  practice_area text not null,
  linkedin_url text,
  biography text not null,
  years_experience int not null default 0 check (years_experience >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.mentee_profiles (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null unique references public.profiles(id) on delete cascade,
  branch_of_service text not null,
  current_school text not null,
  graduation_year int check (graduation_year between 1900 and 2200),
  career_goals text not null,
  biography text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.availability (
  id uuid primary key default gen_random_uuid(),
  mentor_id uuid not null references public.mentor_profiles(id) on delete cascade,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  is_booked boolean not null default false,
  created_at timestamptz not null default now(),
  constraint availability_30_minutes check (ends_at = starts_at + interval '30 minutes'),
  constraint availability_future check (ends_at > starts_at)
);

create unique index availability_unique_mentor_start on public.availability (mentor_id, starts_at);
create index availability_open_idx on public.availability (mentor_id, starts_at) where is_booked = false;

create table public.meetings (
  id uuid primary key default gen_random_uuid(),
  mentor_id uuid not null references public.mentor_profiles(id) on delete cascade,
  mentee_id uuid not null references public.mentee_profiles(id) on delete cascade,
  availability_id uuid not null references public.availability(id) on delete restrict,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status public.meeting_status not null default 'pending',
  meeting_url text,
  mentee_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index meetings_mentor_idx on public.meetings (mentor_id, starts_at);
create index meetings_mentee_idx on public.meetings (mentee_id, starts_at);
create unique index meetings_active_availability_unique
on public.meetings (availability_id)
where status in ('pending', 'approved');

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_profiles_updated_at before update on public.profiles
for each row execute function public.set_updated_at();
create trigger set_mentor_profiles_updated_at before update on public.mentor_profiles
for each row execute function public.set_updated_at();
create trigger set_mentee_profiles_updated_at before update on public.mentee_profiles
for each row execute function public.set_updated_at();
create trigger set_meetings_updated_at before update on public.meetings
for each row execute function public.set_updated_at();

create or replace function public.sync_availability_after_meeting_status()
returns trigger
language plpgsql
as $$
begin
  if new.status in ('declined', 'cancelled') and old.status <> new.status then
    update public.availability
    set is_booked = false
    where id = new.availability_id;
  end if;

  if new.status in ('pending', 'approved') then
    update public.availability
    set is_booked = true
    where id = new.availability_id;
  end if;

  return new;
end;
$$;

create trigger sync_availability_after_meeting_status
after update of status on public.meetings
for each row execute function public.sync_availability_after_meeting_status();

create or replace function public.handle_new_user()
returns trigger
security definer
set search_path = public
language plpgsql
as $$
begin
  insert into public.profiles (id, role, email, full_name)
  values (
    new.id,
    coalesce((new.raw_user_meta_data->>'role')::public.user_role, 'mentee'),
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.request_meeting(
  p_mentor_id uuid,
  p_mentee_id uuid,
  p_availability_id uuid,
  p_note text
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_slot public.availability%rowtype;
  v_meeting_id uuid;
begin
  select * into v_slot
  from public.availability
  where id = p_availability_id
    and mentor_id = p_mentor_id
    and is_booked = false
    and starts_at > now()
  for update;

  if not found then
    raise exception 'This time slot is no longer available.';
  end if;

  if not exists (
    select 1 from public.mentee_profiles
    where id = p_mentee_id and profile_id = auth.uid()
  ) then
    raise exception 'Only the signed-in mentee can request this meeting.';
  end if;

  update public.availability set is_booked = true where id = p_availability_id;

  insert into public.meetings (
    mentor_id,
    mentee_id,
    availability_id,
    starts_at,
    ends_at,
    mentee_note
  )
  values (
    p_mentor_id,
    p_mentee_id,
    p_availability_id,
    v_slot.starts_at,
    v_slot.ends_at,
    nullif(trim(p_note), '')
  )
  returning id into v_meeting_id;

  return v_meeting_id;
end;
$$;

alter table public.profiles enable row level security;
alter table public.mentor_profiles enable row level security;
alter table public.mentee_profiles enable row level security;
alter table public.availability enable row level security;
alter table public.meetings enable row level security;

create policy "Profiles are visible to authenticated users"
on public.profiles for select
to authenticated
using (true);

create policy "Users manage their own profile"
on public.profiles for update
to authenticated
using (id = auth.uid())
with check (id = auth.uid());

create policy "Admins manage profiles"
on public.profiles for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "Mentors are publicly readable"
on public.mentor_profiles for select
to anon, authenticated
using (true);

create policy "Mentors manage their mentor profile"
on public.mentor_profiles for all
to authenticated
using (profile_id = auth.uid())
with check (profile_id = auth.uid());

create policy "Admins manage mentor profiles"
on public.mentor_profiles for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "Mentees read their own profile"
on public.mentee_profiles for select
to authenticated
using (profile_id = auth.uid() or public.is_admin());

create policy "Mentors read mentees who requested meetings"
on public.mentee_profiles for select
to authenticated
using (
  exists (
    select 1
    from public.meetings m
    join public.mentor_profiles mp on mp.id = m.mentor_id
    where m.mentee_id = mentee_profiles.id
      and mp.profile_id = auth.uid()
  )
);

create policy "Mentees manage their mentee profile"
on public.mentee_profiles for all
to authenticated
using (profile_id = auth.uid())
with check (profile_id = auth.uid());

create policy "Availability is publicly readable"
on public.availability for select
to anon, authenticated
using (true);

create policy "Mentors manage own availability"
on public.availability for all
to authenticated
using (
  exists (
    select 1 from public.mentor_profiles
    where id = availability.mentor_id and profile_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.mentor_profiles
    where id = availability.mentor_id and profile_id = auth.uid()
  )
);

create policy "Meeting participants can read meetings"
on public.meetings for select
to authenticated
using (
  public.is_admin()
  or exists (
    select 1 from public.mentor_profiles
    where id = meetings.mentor_id and profile_id = auth.uid()
  )
  or exists (
    select 1 from public.mentee_profiles
    where id = meetings.mentee_id and profile_id = auth.uid()
  )
);

create policy "Mentors can update their meetings"
on public.meetings for update
to authenticated
using (
  exists (
    select 1 from public.mentor_profiles
    where id = meetings.mentor_id and profile_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.mentor_profiles
    where id = meetings.mentor_id and profile_id = auth.uid()
  )
);

create policy "Admins manage meetings"
on public.meetings for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "Mentees can cancel their meetings"
on public.meetings for update
to authenticated
using (
  exists (
    select 1 from public.mentee_profiles
    where id = meetings.mentee_id and profile_id = auth.uid()
  )
)
with check (
  status = 'cancelled'
  and exists (
    select 1 from public.mentee_profiles
    where id = meetings.mentee_id and profile_id = auth.uid()
  )
);

create view public.public_mentor_profiles as
select
  mp.id,
  mp.profile_id,
  p.full_name,
  mp.headshot_url,
  mp.branch_of_service,
  mp.years_served,
  mp.law_school,
  mp.graduation_year,
  mp.employer,
  mp.title,
  mp.practice_area,
  mp.linkedin_url,
  mp.biography,
  mp.years_experience,
  mp.created_at,
  mp.updated_at
from public.mentor_profiles mp
join public.profiles p on p.id = mp.profile_id;

grant select on public.public_mentor_profiles to anon, authenticated;

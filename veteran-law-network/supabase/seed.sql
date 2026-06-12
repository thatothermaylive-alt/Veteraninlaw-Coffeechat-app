insert into auth.users (
  id,
  instance_id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_user_meta_data,
  created_at,
  updated_at
) values
('11111111-1111-1111-1111-111111111111', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'admin@vln.test', crypt('password123', gen_salt('bf')), now(), '{"full_name":"Admin User","role":"admin"}', now(), now()),
('22222222-2222-2222-2222-222222222222', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'elena.martinez@vln.test', crypt('password123', gen_salt('bf')), now(), '{"full_name":"Elena Martinez","role":"mentor"}', now(), now()),
('33333333-3333-3333-3333-333333333333', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'marcus.lee@vln.test', crypt('password123', gen_salt('bf')), now(), '{"full_name":"Marcus Lee","role":"mentor"}', now(), now()),
('44444444-4444-4444-4444-444444444444', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'jordan.price@vln.test', crypt('password123', gen_salt('bf')), now(), '{"full_name":"Jordan Price","role":"mentee"}', now(), now())
on conflict (id) do nothing;

insert into public.mentor_profiles (
  profile_id,
  branch_of_service,
  years_served,
  law_school,
  graduation_year,
  employer,
  title,
  practice_area,
  linkedin_url,
  biography,
  years_experience
) values
('22222222-2222-2222-2222-222222222222', 'Navy', 8, 'Georgetown University Law Center', 2014, 'Harrington & Cole LLP', 'Partner', 'Corporate', 'https://www.linkedin.com', 'Elena advises growth companies and veteran-owned businesses on transactions, governance, and career transitions into private practice.', 12),
('33333333-3333-3333-3333-333333333333', 'Army', 6, 'University of Virginia School of Law', 2018, 'U.S. Department of Justice', 'Trial Attorney', 'Government', 'https://www.linkedin.com', 'Marcus mentors veterans interested in litigation, clerkships, public service, and building a sustainable legal career after military service.', 8)
on conflict (profile_id) do nothing;

insert into public.mentee_profiles (
  profile_id,
  branch_of_service,
  current_school,
  graduation_year,
  career_goals,
  biography
) values
('44444444-4444-4444-4444-444444444444', 'Marine Corps', 'Howard University School of Law', 2027, 'Explore litigation and federal service roles.', 'Jordan is a first-year law student seeking practical advice on internships, networking, and legal writing.')
on conflict (profile_id) do nothing;

insert into public.availability (mentor_id, starts_at, ends_at)
select id, now() + interval '3 days', now() + interval '3 days' + interval '30 minutes'
from public.mentor_profiles
where profile_id = '22222222-2222-2222-2222-222222222222'
on conflict do nothing;

insert into public.availability (mentor_id, starts_at, ends_at)
select id, now() + interval '5 days', now() + interval '5 days' + interval '30 minutes'
from public.mentor_profiles
where profile_id = '33333333-3333-3333-3333-333333333333'
on conflict do nothing;

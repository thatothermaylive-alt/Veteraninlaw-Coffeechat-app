[README.md](https://github.com/user-attachments/files/28890748/README.md)
# Veteraninlaw-Coffeechat-app
Networking made easy for us. 
# Veteran Law Network

Production-ready Next.js 15 application that connects military veterans who are attorneys with veterans seeking legal career guidance through 30-minute virtual coffee chats.

## Stack

- Next.js 15 App Router
- TypeScript
- Tailwind CSS
- ShadCN-style UI components
- Supabase Auth
- Supabase PostgreSQL with RLS
- Vercel deployment

## Features

- Email/password authentication
- Forgot password flow
- Role selection at signup
- Mentor and mentee dashboards
- Mentor profile creation
- Mentee profile creation
- Mentor availability management
- Public mentor browsing with filters
- 30-minute meeting requests
- Transactional booking with no double booking
- Mentor approval or decline workflow
- Optional approved meeting URL
- Mentee cancellation
- Admin dashboard

## Local setup

1. Install dependencies:

```bash
npm install
```

2. Copy the environment file:

```bash
cp .env.example .env.local
```

3. Create a Supabase project and set:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

4. Apply the database migration in Supabase SQL editor or with the Supabase CLI:

```bash
supabase db push
```

5. Optional local seed data:

```bash
supabase db reset
```

Seed users use `password123`:

- `admin@vln.test`
- `elena.martinez@vln.test`
- `marcus.lee@vln.test`
- `jordan.price@vln.test`

6. Run the app:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Supabase configuration

In Supabase Auth settings:

- Site URL: `http://localhost:3000` locally
- Redirect URL: `http://localhost:3000/auth/callback`
- Production redirect URL: `https://your-vercel-domain.vercel.app/auth/callback`

The migration creates:

- `profiles`
- `mentor_profiles`
- `mentee_profiles`
- `availability`
- `meetings`
- `public_mentor_profiles` sanitized public directory view
- RLS policies for mentors, mentees, admins, and public mentor browsing
- `request_meeting` RPC for transactional booking

## Vercel deployment

1. Push this repository to GitHub.
2. Import the project in Vercel.
3. If your GitHub repository contains the surrounding Codex workspace, set the Vercel **Root Directory** to:

```bash
outputs/veteran-law-network
```

If you publish only this app folder as its own repository, leave Root Directory as the repository root.
4. Add environment variables:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
NEXT_PUBLIC_SITE_URL=https://your-vercel-domain.vercel.app
```

5. Apply the Supabase migration to the production Supabase project.
6. Add the Vercel callback URL to Supabase Auth redirects.
7. Deploy.

### Fixing Vercel `NOT_FOUND`

This project lives in `outputs/veteran-law-network` inside the Codex workspace. If Vercel is pointed at the parent workspace folder, it will not deploy the Next.js app because the parent folder does not contain the app's `package.json`, `app/`, or `next.config.ts`.

In Vercel, open **Project Settings -> General -> Root Directory** and set it to `outputs/veteran-law-network`, then redeploy. Also confirm you are opening the latest deployment URL from the Vercel dashboard and that the deployment was not deleted, paused, or assigned to another team.

## Quality checks

```bash
npm run typecheck
npm run build
```

## Accessibility and design notes

The interface uses semantic landmarks, labeled form controls, keyboard focus states, accessible color contrast, and responsive layouts. The visual design is intentionally restrained: navy primary color, white background, compact cards, and professional legal-sector typography.

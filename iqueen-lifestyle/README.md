# iQueen Lifestyle — Wholesale Catalogue Platform

Next.js (App Router) · TypeScript · Tailwind CSS · Supabase (Postgres, Auth, Storage).

## Build status

| Phase | Status |
|---|---|
| 1. Setup, branding, public website | Done |
| 2. Database, auth, buyer approval (schema + RLS + registration/login/reset) | Done |
| 3. Admin dashboard & product management | Next |
| 4–10. AI extraction, review, private catalogue, RFQ, email/WhatsApp, PDF generator, hardening | Planned |

## Setup

1. `npm install`
2. Copy `.env.example` to `.env.local` and fill in the Supabase values.
3. In Supabase → SQL editor, run `supabase/migrations/0001_init.sql`.
4. Supabase → Authentication → URL Configuration: set Site URL to your site URL and add `<site url>/auth/callback` to Redirect URLs. Keep "Confirm email" enabled.
5. `npm run dev` and open http://localhost:3000.

## Creating the first administrator

New sign-ups are always `buyer` / `pending` (enforced by a database trigger). To create an admin:

1. Register normally on `/register` and verify the email.
2. In the Supabase SQL editor run:

```sql
update public.profiles
set role = 'super_admin', status = 'approved'
where email = 'you@example.com';
```

(The SQL editor runs as the database owner, so the protective trigger allows this.)

## Company details and logo

- Address, email, WhatsApp number, Instagram and Facebook URLs are set through the `NEXT_PUBLIC_*` variables in `.env.local`. Anything left blank is hidden.
- Logo: add the file as `public/logo.png` and follow the note in `src/components/site/Logo.tsx`.
- Photography: spots marked "TODO" use `PhotoPlaceholder`; replace with real images.

## Security notes

- Row Level Security is enabled on every table. Only approved buyers can read published products; admins manage everything; buyers see only their own profile and enquiries.
- Users cannot change their own role or status (trigger `protect_profile_privileged_columns`).
- `SUPABASE_SERVICE_ROLE_KEY` must only be used in server code and never committed.
- Storage buckets `catalogue-uploads` and `product-images` are private.

## Deploying to Vercel

Import the repo, add the environment variables from `.env.example`, deploy, then update the Supabase Site URL and redirect URLs to the production domain.

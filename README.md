# Construction Hub

Construction Hub is a two-sided marketplace connecting property owners and builders.

## Tech stack

- Next.js (App Router)
- Tailwind CSS
- Supabase (Auth + PostgreSQL + Realtime + Storage)
- Vercel (Deployment)

## Setup

### 1) Create env file

```bash
cp .env.example .env.local
```

Set the values in `.env.local`:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_SITE_URL` (for OTP callback, local default is `http://localhost:3000`)

### 2) Install dependencies

```bash
npm install
```

### 3) Run app

```bash
npm run dev
```

### 4) Supabase Storage buckets

Create public buckets named:

- `builder-verification-docs` (Step 7)
- `review-evidence` (Step 8)

## Completed steps

### Step 1 – Project setup

- Next.js + Tailwind configured
- Supabase browser/server clients added
- Middleware scaffolded for auth session refresh

### Step 2 – Database design

- SQL schema is provided in `supabase_schema_step2.sql`
- Includes required tables, constraints, triggers, and RLS policies

### Step 3 – Authentication

- Email OTP sign-in/sign-up using Supabase
- Role selection on auth form (Owner or Builder)
- Callback route to exchange auth code and upsert role into `public.users`
- Protected dashboard and profile setup routes

### Step 4 – Role-based profile pages

- Builder profile form + owner profile form with save/fetch from Supabase

### Step 5 – Builder discovery

- Owner-only builder discovery route with search and filters

### Step 6 – In-app messaging

- Project-based one-to-one chat with Supabase Realtime

### Step 7 – Verification badge flow

- Builder doc upload + admin approval + verified badge updates

### Step 8 – Evidence-based reviews

- Owner-only reviews for closed projects
- Mandatory 3–5 photo evidence uploads

### Step 9 – Deployment

Implemented deployment assets and documentation:

- `DEPLOYMENT.md` with complete GitHub + Vercel + Supabase setup flow
- `vercel.json` for explicit Next.js framework configuration
- Production checklist for launch readiness

## Routes

- `/auth`
- `/auth/callback`
- `/dashboard`
- `/profile/setup`
- `/builders`
- `/projects`
- `/messages/[projectId]`
- `/verification`
- `/admin/verifications`
- `/reviews`
- `/reviews/new?projectId=...`

## Project structure

```text
src/
  app/
    admin/verifications/page.js
    auth/
      actions.js
      page.js
      callback/route.js
    builders/page.js
    dashboard/page.js
    messages/[projectId]/page.js
    profile/setup/
      actions.js
      page.js
    projects/page.js
    reviews/
      actions.js
      page.js
      new/page.js
    verification/
      actions.js
      page.js
    globals.css
    layout.js
    page.js
  components/
    chat/
      chat-room.js
  lib/
    supabase/
      client.js
      server.js
  middleware.js
supabase_schema_step2.sql
DEPLOYMENT.md
vercel.json
```

## Status

All requested steps (1–9) are implemented.

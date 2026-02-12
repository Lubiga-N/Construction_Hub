# Construction Hub Deployment (Step 9)

This guide deploys Construction Hub to **Vercel** with **Supabase**.

## 1) Push repository to GitHub

From your local machine:

```bash
git init
git add .
git commit -m "Initial Construction Hub release"
git branch -M main
git remote add origin https://github.com/<your-username>/construction-hub.git
git push -u origin main
```

## 2) Create a Vercel project

1. Go to [https://vercel.com/new](https://vercel.com/new)
2. Import your GitHub repository.
3. Framework should auto-detect as **Next.js**.
4. Click **Deploy**.

## 3) Add environment variables in Vercel

In Vercel project settings → **Environment Variables** add:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_SITE_URL` = your Vercel production URL (e.g. `https://construction-hub.vercel.app`)

Then redeploy.

## 4) Configure Supabase Auth redirect URLs

In Supabase Dashboard → Authentication → URL Configuration:

### Site URL

Set to your Vercel URL:

```text
https://construction-hub.vercel.app
```

### Redirect URLs

Add:

```text
http://localhost:3000/auth/callback
https://construction-hub.vercel.app/auth/callback
```

## 5) Create required Supabase Storage buckets

In Supabase Storage, create these public buckets:

- `builder-verification-docs`
- `review-evidence`

## 6) Run SQL schema in Supabase

Open Supabase SQL Editor and run:

- `supabase_schema_step2.sql`

## 7) Final production smoke checklist

- Login with OTP works.
- Owner can search builders.
- Project chat sends and receives messages in realtime.
- Builder can upload verification doc.
- Admin can approve builder.
- Owner can submit review for closed project with 3–5 photos.

## 8) Optional custom domain

In Vercel project settings, add your custom domain and update:

- `NEXT_PUBLIC_SITE_URL`
- Supabase Site URL + Redirect URLs

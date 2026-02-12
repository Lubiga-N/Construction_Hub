-- Construction Hub - Step 2 Database Design
-- Run this in Supabase SQL Editor.

create extension if not exists "pgcrypto";

-- 1) Enums
create type public.user_role as enum ('owner', 'builder', 'admin');
create type public.project_status as enum ('open', 'in_progress', 'closed', 'cancelled');

-- 2) users (application profile tied to auth.users)
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  role public.user_role not null,
  full_name text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3) builder_profiles
create table if not exists public.builder_profiles (
  user_id uuid primary key references public.users(id) on delete cascade,
  company_name text not null,
  location text not null,
  skills text[] not null default '{}',
  project_types text[] not null default '{}',
  budget_min numeric(12,2) not null check (budget_min >= 0),
  budget_max numeric(12,2) not null check (budget_max >= budget_min),
  portfolio_image_urls text[] not null default '{}',
  verification_doc_url text,
  is_verified boolean not null default false,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4) owner_profiles
create table if not exists public.owner_profiles (
  user_id uuid primary key references public.users(id) on delete cascade,
  project_location text not null,
  budget_min numeric(12,2) not null check (budget_min >= 0),
  budget_max numeric(12,2) not null check (budget_max >= budget_min),
  project_type text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5) projects
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.users(id) on delete cascade,
  builder_id uuid not null references public.users(id) on delete cascade,
  title text not null,
  description text,
  location text not null,
  project_type text not null,
  budget_min numeric(12,2) not null check (budget_min >= 0),
  budget_max numeric(12,2) not null check (budget_max >= budget_min),
  status public.project_status not null default 'open',
  closed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint owner_builder_different check (owner_id <> builder_id)
);

-- 6) messages (project-based room)
create table if not exists public.messages (
  id bigserial primary key,
  project_id uuid not null references public.projects(id) on delete cascade,
  sender_id uuid not null references public.users(id) on delete cascade,
  body text not null check (char_length(trim(body)) > 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_messages_project_created_at
  on public.messages(project_id, created_at asc);

-- 7) reviews (allowed after project closed)
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null unique references public.projects(id) on delete cascade,
  owner_id uuid not null references public.users(id) on delete cascade,
  builder_id uuid not null references public.users(id) on delete cascade,
  quality_rating int not null check (quality_rating between 1 and 5),
  timeliness_rating int not null check (timeliness_rating between 1 and 5),
  budget_adherence_rating int not null check (budget_adherence_rating between 1 and 5),
  communication_rating int not null check (communication_rating between 1 and 5),
  comment text,
  photo_urls text[] not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint review_photos_count check (coalesce(array_length(photo_urls, 1), 0) between 3 and 5)
);

-- Trigger: only allow review creation when project is closed
create or replace function public.enforce_review_on_closed_project()
returns trigger
language plpgsql
as $$
declare
  v_status public.project_status;
begin
  select status into v_status from public.projects where id = new.project_id;

  if v_status is null then
    raise exception 'Project not found';
  end if;

  if v_status <> 'closed' then
    raise exception 'Review can be submitted only after project is closed';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_enforce_review_on_closed_project on public.reviews;
create trigger trg_enforce_review_on_closed_project
before insert on public.reviews
for each row
execute function public.enforce_review_on_closed_project();

-- Keep owner_id and builder_id in reviews aligned with the project
create or replace function public.sync_review_participants_from_project()
returns trigger
language plpgsql
as $$
declare
  v_owner_id uuid;
  v_builder_id uuid;
begin
  select owner_id, builder_id into v_owner_id, v_builder_id
  from public.projects
  where id = new.project_id;

  if v_owner_id is null or v_builder_id is null then
    raise exception 'Invalid project participants';
  end if;

  new.owner_id := v_owner_id;
  new.builder_id := v_builder_id;

  return new;
end;
$$;

drop trigger if exists trg_sync_review_participants on public.reviews;
create trigger trg_sync_review_participants
before insert on public.reviews
for each row
execute function public.sync_review_participants_from_project();

-- updated_at helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_users_updated_at on public.users;
create trigger trg_users_updated_at
before update on public.users
for each row
execute function public.set_updated_at();

drop trigger if exists trg_builder_profiles_updated_at on public.builder_profiles;
create trigger trg_builder_profiles_updated_at
before update on public.builder_profiles
for each row
execute function public.set_updated_at();

drop trigger if exists trg_owner_profiles_updated_at on public.owner_profiles;
create trigger trg_owner_profiles_updated_at
before update on public.owner_profiles
for each row
execute function public.set_updated_at();

drop trigger if exists trg_projects_updated_at on public.projects;
create trigger trg_projects_updated_at
before update on public.projects
for each row
execute function public.set_updated_at();

drop trigger if exists trg_reviews_updated_at on public.reviews;
create trigger trg_reviews_updated_at
before update on public.reviews
for each row
execute function public.set_updated_at();

-- RLS
alter table public.users enable row level security;
alter table public.builder_profiles enable row level security;
alter table public.owner_profiles enable row level security;
alter table public.projects enable row level security;
alter table public.messages enable row level security;
alter table public.reviews enable row level security;

-- Users: can view all, edit own
create policy "users_select_all" on public.users
for select
using (true);

create policy "users_insert_own" on public.users
for insert
with check (auth.uid() = id);

create policy "users_update_own" on public.users
for update
using (auth.uid() = id)
with check (auth.uid() = id);

-- Builder profiles: public read, owner can edit own
create policy "builder_profiles_select_all" on public.builder_profiles
for select
using (true);

create policy "builder_profiles_insert_own" on public.builder_profiles
for insert
with check (auth.uid() = user_id);

create policy "builder_profiles_update_own" on public.builder_profiles
for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

-- Owner profiles: private to owner + admin/service role (auth.jwt role admin check can be added later)
create policy "owner_profiles_select_own" on public.owner_profiles
for select
using (auth.uid() = user_id);

create policy "owner_profiles_insert_own" on public.owner_profiles
for insert
with check (auth.uid() = user_id);

create policy "owner_profiles_update_own" on public.owner_profiles
for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

-- Projects: participants can see/manage
create policy "projects_select_participants" on public.projects
for select
using (auth.uid() = owner_id or auth.uid() = builder_id);

create policy "projects_insert_owner" on public.projects
for insert
with check (auth.uid() = owner_id);

create policy "projects_update_participants" on public.projects
for update
using (auth.uid() = owner_id or auth.uid() = builder_id)
with check (auth.uid() = owner_id or auth.uid() = builder_id);

-- Messages: participants can read/write in their project room
create policy "messages_select_project_participants" on public.messages
for select
using (
  exists (
    select 1 from public.projects p
    where p.id = project_id
      and (p.owner_id = auth.uid() or p.builder_id = auth.uid())
  )
);

create policy "messages_insert_project_participants" on public.messages
for insert
with check (
  auth.uid() = sender_id
  and exists (
    select 1 from public.projects p
    where p.id = project_id
      and (p.owner_id = auth.uid() or p.builder_id = auth.uid())
  )
);

-- Reviews: participants can read; owner can insert once project is closed
create policy "reviews_select_participants" on public.reviews
for select
using (auth.uid() = owner_id or auth.uid() = builder_id);

create policy "reviews_insert_owner_only" on public.reviews
for insert
with check (auth.uid() = owner_id);

-- ============================================================
-- Abode — Supabase Schema Setup
-- Run this in: Supabase Dashboard > SQL Editor > New query
-- ============================================================

-- 1. Applications table
create table if not exists public.applications (
  id               uuid primary key default gen_random_uuid(),
  created_at       timestamptz not null default now(),

  -- Personal
  full_name        text not null,
  email            text not null,
  linkedin_url     text,

  -- CV
  cv_url           text,

  -- Job preferences
  desired_role     text not null,
  location         text not null,
  work_mode        text check (work_mode in ('remote', 'hybrid', 'onsite')),
  salary_currency  text default 'GBP',
  salary_min       integer,
  salary_max       integer,
  notes            text
);

-- 2. Enable Row Level Security
alter table public.applications enable row level security;

-- 3. Allow anonymous inserts (your landing page submits without auth)
create policy "Anyone can insert applications"
  on public.applications
  for insert
  to anon
  with check (true);

-- 4. (Optional) Allow authenticated admin reads — enable if you add auth later
-- create policy "Authenticated users can read applications"
--   on public.applications
--   for select
--   to authenticated
--   using (true);


-- ============================================================
-- Supabase Storage — create a bucket for CVs
-- ============================================================
-- Run this separately OR use the Supabase dashboard:
--   Storage > New bucket > Name: "cvs" > Public: ON

insert into storage.buckets (id, name, public)
values ('cvs', 'cvs', true)
on conflict do nothing;

-- Allow anyone to upload to the cvs bucket
create policy "Anyone can upload CVs"
  on storage.objects
  for insert
  to anon
  with check (bucket_id = 'cvs');

-- Allow anyone to read CVs (needed for public URL)
create policy "Anyone can read CVs"
  on storage.objects
  for select
  to anon
  using (bucket_id = 'cvs');

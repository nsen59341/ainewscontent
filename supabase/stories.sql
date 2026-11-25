-- Run this once in Supabase: SQL Editor (project "ainewscontent").
-- It makes the stories table and lets signed-in people read it.
-- Only the app's server writes to it, using the private key.

create table if not exists public.stories (
  id text primary key,
  title text not null,
  summary text not null default '',
  source_name text not null,
  source_link text not null,
  published_at timestamptz not null,
  score integer not null default 1,
  fetched_at timestamptz not null default now()
);

alter table public.stories enable row level security;

create policy "Signed-in users can read stories"
  on public.stories for select to authenticated using (true);

-- Run this once in Supabase: SQL Editor (project "ainewscontent").
-- It makes the posts and hooks tables. Each person only sees their own rows.

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  story_id text not null references public.stories (id) on delete set null,
  story_title text not null,
  story_link text not null,
  body text not null,
  image_link text,
  created_at timestamptz not null default now()
);

create table if not exists public.hooks (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  text text not null,
  position integer not null,
  is_chosen boolean not null default false
);

alter table public.posts enable row level security;
alter table public.hooks enable row level security;

create policy "Users see their own posts"
  on public.posts for select to authenticated using (user_id = auth.uid());

create policy "Users save their own posts"
  on public.posts for insert to authenticated with check (user_id = auth.uid());

create policy "Users change their own posts"
  on public.posts for update to authenticated using (user_id = auth.uid());

create policy "Users see hooks on their own posts"
  on public.hooks for select to authenticated using (
    exists (select 1 from public.posts p where p.id = post_id and p.user_id = auth.uid())
  );

create policy "Users save hooks on their own posts"
  on public.hooks for insert to authenticated with check (
    exists (select 1 from public.posts p where p.id = post_id and p.user_id = auth.uid())
  );

create policy "Users change hooks on their own posts"
  on public.hooks for update to authenticated using (
    exists (select 1 from public.posts p where p.id = post_id and p.user_id = auth.uid())
  );

-- Run once in Supabase dashboard → SQL Editor
create table if not exists public.resources (
  id uuid primary key default gen_random_uuid(),
  discord_id text unique,
  cohort text not null default 'data',
  no text default 'NEW',
  title text not null,
  date text,
  level text default 'Video',
  img text,
  video text,
  tags text[] default '{}',
  notes text[] default '{}',
  created_at timestamptz default now()
);
alter table public.resources enable row level security;
create policy "public read" on public.resources for select using (true);
-- writes only via server API (service role key bypasses RLS)

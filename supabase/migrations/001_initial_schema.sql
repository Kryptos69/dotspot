-- Dotspot — initial schema (Supabase PostgreSQL)
-- Apply with: supabase db push  (or paste into SQL Editor)

create extension if not exists pgcrypto;

-- Categories ---------------------------------------------------------------
create table if not exists public.categories (
  id          uuid primary key default gen_random_uuid(),
  slug        text unique not null,
  label       text not null,
  description text,
  created_at  timestamptz not null default now()
);

-- Sources ------------------------------------------------------------------
create table if not exists public.sources (
  id                text primary key,
  name              text not null,
  homepage          text not null,
  feed_url          text,
  kind              text not null check (kind in ('api','rss','web','manual')),
  refresh_hours     int  not null default 6,
  enabled           boolean not null default true,
  last_successful_at timestamptz,
  last_attempted_at  timestamptz,
  last_error        text,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

-- Opportunities --------------------------------------------------------------
create table if not exists public.opportunities (
  id                  uuid primary key default gen_random_uuid(),
  slug                text unique not null,
  title               text not null,
  description         text not null default '',
  organisation        text not null default '',
  category_slug       text not null references public.categories(slug) on delete restrict,
  source_id           text not null references public.sources(id) on delete restrict,
  source_name         text not null default '',
  source_url          text not null,
  application_url     text not null,
  logo_url            text,
  blockchain_ecosystems text[] not null default '{}',
  country_eligibility text[] not null default '{Worldwide}',
  countries           text[] not null default '{Worldwide}',
  location_type       text not null check (location_type in ('remote','onsite','hybrid')),
  location_label      text not null default 'Remote',
  skills              text[] not null default '{}',
  experience_level    text not null check (experience_level in ('beginner','intermediate','advanced','any')),
  beginner_friendly   boolean not null default false,
  reward_type         text not null default 'none',
  reward_min          numeric,
  reward_max          numeric,
  reward_currency     text not null default 'USD',
  reward_label        text,
  application_start   timestamptz not null default now(),
  application_deadline timestamptz,           -- null = rolling / unconfirmed (never inferred)
  event_start         timestamptz,
  event_end           timestamptz,
  status              text not null default 'open',
  verification_status text not null check (verification_status in ('verified','unverified','under_verification','stale')),
  featured            boolean not null default false,
  dedupe_hash         text unique,             -- hash(source_url + title) for idempotent upserts
  last_verified_at    timestamptz not null default now(),
  last_synced_at      timestamptz not null default now(),
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create index if not exists idx_opportunities_category_deadline
  on public.opportunities (category_slug, application_deadline);
create index if not exists idx_opportunities_deadline
  on public.opportunities (application_deadline);
create index if not exists idx_opportunities_ecosystems
  on public.opportunities using gin (blockchain_ecosystems);
create index if not exists idx_opportunities_skills
  on public.opportunities using gin (skills);
create index if not exists idx_opportunities_featured
  on public.opportunities (featured) where featured;

-- Profiles -------------------------------------------------------------------
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  country     text,
  skills      text[] not null default '{}',
  ecosystems  text[] not null default '{}',
  experience_level text not null default 'any',
  remote_only boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Saved opportunities --------------------------------------------------------
create table if not exists public.saved_opportunities (
  user_id        uuid not null references auth.users(id) on delete cascade,
  opportunity_id uuid not null references public.opportunities(id) on delete cascade,
  created_at     timestamptz not null default now(),
  primary key (user_id, opportunity_id)
);

-- Submissions (moderation queue) ---------------------------------------------
create table if not exists public.submissions (
  id              uuid primary key default gen_random_uuid(),
  title           text not null,
  organisation    text not null,
  category_slug   text not null,
  description     text not null,
  source_url      text not null,
  application_url text not null,
  deadline        timestamptz,
  reward          text,
  ecosystems      text[] not null default '{}',
  skills          text[] not null default '{}',
  location_type   text not null default 'remote',
  country         text not null default 'Worldwide',
  status          text not null default 'pending' check (status in ('pending','approved','rejected')),
  submitted_by    uuid references auth.users(id) on delete set null,
  reviewer_note   text,
  created_at      timestamptz not null default now()
);

-- Reports ----------------------------------------------------------------------
create table if not exists public.reports (
  id                uuid primary key default gen_random_uuid(),
  opportunity_id    uuid references public.opportunities(id) on delete set null,
  opportunity_slug  text,
  type              text not null,
  detail            text not null default '',
  status            text not null default 'open' check (status in ('open','resolved','dismissed')),
  reported_by       uuid references auth.users(id) on delete set null,
  created_at        timestamptz not null default now()
);

-- Notifications ------------------------------------------------------------------
create table if not exists public.notifications (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  title      text not null,
  body       text not null default '',
  kind       text not null default 'system',
  href       text,
  is_read    boolean not null default false,
  created_at timestamptz not null default now()
);

-- User preferences ---------------------------------------------------------------
create table if not exists public.user_preferences (
  user_id             uuid primary key references auth.users(id) on delete cascade,
  followed_categories text[] not null default '{}',
  ecosystems          text[] not null default '{}',
  skills              text[] not null default '{}',
  country             text,
  remote_only         boolean not null default false,
  experience_level    text not null default 'any',
  notifications       jsonb not null default '{"deadlineReminders":true,"newAlerts":true,"categoryAlerts":true,"submissionUpdates":true,"emailDigest":false}'::jsonb,
  updated_at          timestamptz not null default now()
);

-- Admin roles ------------------------------------------------------------------
create table if not exists public.admin_roles (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- Sync logs ----------------------------------------------------------------------
create table if not exists public.sync_logs (
  id                  uuid primary key default gen_random_uuid(),
  source_name         text not null,
  success             boolean not null,
  records_discovered  int not null default 0,
  records_updated     int not null default 0,
  records_rejected    int not null default 0,
  duration_ms         int,
  error               text,
  attempted_at        timestamptz not null default now()
);
create index if not exists idx_sync_logs_source_time on public.sync_logs (source_name, attempted_at desc);

-- Platform settings (single row) -------------------------------------------------
create table if not exists public.platform_settings (
  id             int primary key check (id = 1),
  site_name      text not null default 'Dotspot',
  contact_email  text,
  require_moderation boolean not null default true,
  updated_at     timestamptz not null default now()
);
insert into public.platform_settings (id) values (1) on conflict (id) do nothing;

-- Helper: is the current user an admin? -------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql stable
as $$
  select exists (select 1 from public.admin_roles where user_id = auth.uid());
$$;

-- Row Level Security ---------------------------------------------------------------
alter table public.categories        enable row level security;
alter table public.sources           enable row level security;
alter table public.opportunities     enable row level security;
alter table public.profiles          enable row level security;
alter table public.saved_opportunities enable row level security;
alter table public.submissions       enable row level security;
alter table public.reports           enable row level security;
alter table public.notifications     enable row level security;
alter table public.user_preferences  enable row level security;
alter table public.admin_roles       enable row level security;
alter table public.sync_logs         enable row level security;
alter table public.platform_settings enable row level security;

-- Public read: categories, sources (non-sensitive fields), opportunities
create policy "public read categories" on public.categories for select using (true);
create policy "public read sources"    on public.sources    for select using (true);
create policy "public read opportunities" on public.opportunities for select using (true);

-- Admin write access
create policy "admin write categories"    on public.categories    for all using (public.is_admin()) with check (public.is_admin());
create policy "admin write sources"       on public.sources       for all using (public.is_admin()) with check (public.is_admin());
create policy "admin write opportunities" on public.opportunities for all using (public.is_admin()) with check (public.is_admin());
create policy "admin read sync logs"      on public.sync_logs     for select using (public.is_admin());
create policy "admin read submissions"    on public.submissions   for select using (public.is_admin());
create policy "admin update submissions"  on public.submissions   for update using (public.is_admin()) with check (public.is_admin());
create policy "admin read reports"        on public.reports       for select using (public.is_admin());
create policy "admin update reports"      on public.reports       for update using (public.is_admin()) with check (public.is_admin());
create policy "admin all settings"        on public.platform_settings for all using (public.is_admin()) with check (public.is_admin());
create policy "public read settings"      on public.platform_settings for select using (true);

-- Own-row access
create policy "own profile"        on public.profiles          for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "own preferences"    on public.user_preferences  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own saved"          on public.saved_opportunities for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own notifications"  on public.notifications     for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own submissions"    on public.submissions       for select using (auth.uid() = submitted_by);
create policy "insert submissions" on public.submissions       for insert with check (auth.uid() = submitted_by or submitted_by is null);
create policy "insert own reports" on public.reports            for insert with check (auth.uid() = reported_by or reported_by is null);
create policy "admin only roles"   on public.admin_roles        for select using (public.is_admin());

-- Seed categories & sources ---------------------------------------------------------
insert into public.categories (slug, label, description) values
  ('hackathons','Hackathons','International, online, offline, university and ecosystem hackathons.'),
  ('grants','Grants & Funding','Ecosystem grants, developer grants, startup and research funding.'),
  ('bounties','Bounties','Coding, design, content, research and security bounties.'),
  ('jobs','Web3 Jobs','Full-time, part-time and remote roles.'),
  ('internships','Internships','Internships and entry-level programmes.'),
  ('ambassador','Ambassador Programs','Community ambassador programmes.'),
  ('testnets','Testnets','Incentivised testnets and early participation.'),
  ('quests','Quests & Campaigns','Learning quests and community campaigns.'),
  ('accelerators','Accelerators','Accelerators, incubators and competitions.'),
  ('events','Events & Conferences','Conferences, meetups and workshops.'),
  ('scholarships','Scholarships & Fellowships','Scholarships and fellowships.'),
  ('open-source','Open-Source Programs','Paid issues and OSS programmes.'),
  ('research','Research Opportunities','Research grants and collaborations.'),
  ('bug-bounties','Bug Bounties','Responsible-disclosure security programmes.')
on conflict (slug) do nothing;

insert into public.sources (id, name, homepage, kind, refresh_hours) values
  ('ethglobal','ETHGlobal','https://ethglobal.com','web',6),
  ('dorahacks','DoraHacks','https://dorahacks.io','web',6),
  ('gitcoin','Gitcoin','https://gitcoin.co','web',12),
  ('superteam','Superteam Earn','https://earn.superteam.fun','web',3),
  ('web3career','Web3.career','https://web3.career','web',6),
  ('foundations','Official foundation & programme pages','https://ethereum.org','manual',12),
  ('community','Community submissions','https://ethereum.org','manual',24)
on conflict (id) do nothing;

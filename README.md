# Dotspot

**Your next Web3 opportunity starts here.** Discover jobs, hackathons, grants, bounties and more — everything worth building for, in one place.

*Discover. Build. Earn. Grow.*

Dotspot is an open-source (MIT) Web3 opportunity discovery platform: a searchable, filterable board of hackathons, grants, jobs, internships, bounties, ambassador programmes, testnets, quests, accelerators, events, scholarships, open-source programmes, research and bug bounties — aggregated from official sources, verified against them, and kept fresh by an automated sync engine.

## Features

- **36 production pages** — home, discover, 14 category boards, opportunity details, about/submit/contact/legal, account pages (profile, saved, my submissions, recommendations, notifications, calendar, preferences) and a protected admin console (dashboard, opportunities, sources, moderation, reports, sync logs, settings).
- **Real search & filters** — title/org/skill/ecosystem search with category, ecosystem, country, remote, experience, reward, deadline, status and beginner-friendly filters. State lives in the URL (`/discover?q=solana&category=bounties&sort=deadline`) and is shareable.
- **Deadline intelligence** — open / upcoming / closing-soon / closing-today / closed computed in UTC, displayed in the visitor's timezone. Expired listings archive instead of disappearing.
- **Verification states** — verified / under-verification / stale, always with original source, official application URL, last-verified and last-synced timestamps.
- **Automated ingestion** — per-source adapters (`src/lib/sources`) fetch → parse → normalise → validate → dedupe → upsert, with sync logs. Vercel Cron hits `/api/cron/sync` (Bearer `CRON_SECRET`) every 6 hours. Failed sources never overwrite last-good data and are reported as failed.
- **Auth & personalisation** — Supabase Auth (email + Google OAuth when configured), saved items, followed categories, and a ranked "For you" feed. Browsing never requires an account.
- **Community submissions & moderation** — submissions enter a queue; admins approve/reject with notes; users can report expired/incorrect/broken/suspicious/duplicate listings.
- **Calendar** — monthly grid + upcoming list, saved-only filter, downloadable `.ics` per deadline.
- **SEO-ready** — server-rendered listing pages, dynamic metadata, JSON-LD on opportunity pages, sitemap/robots, clean `/opportunities/<slug>` URLs.
- **Dark/light themes**, mobile-first layouts, bottom nav on phones, keyboard-focus styles, reduced-motion support.

### Demo mode (honest by design)

Without Supabase env vars, the app runs on a **clearly labelled demo dataset** (`src/lib/seed.ts`) with an amber banner, and auth is local to the browser (demo builder / demo admin buttons on the sign-in page). No fake counts or invented application links: demo application URLs point at each organisation's official homepage. Connect Supabase (below) and real rows replace the demo data everywhere — no code changes.

## Tech stack

Next.js 15 (App Router) · TypeScript · Tailwind CSS · Supabase (PostgreSQL + Auth + RLS) · React Hook Form + Zod · Lucide · Framer Motion (subtle) · Vercel hosting & Cron.

## Quick start (demo)

```bash
npm install
cp .env.example .env.local   # leave values empty for demo mode
npm run dev                  # http://localhost:3000
npm run build                # production build
```

## Supabase setup

1. Create a project at [supabase.com](https://supabase.com).
2. Run `supabase/migrations/001_initial_schema.sql` (SQL Editor, or `supabase db push` with the CLI).
3. In Authentication → Providers, enable **Email**; optionally enable **Google** and add your OAuth credentials, then add `http://localhost:3000/profile` (and your production URL) to redirect URLs.
4. Copy Project URL + anon key into `.env.local` (see `.env.example`). Add the **service-role key** server-side only.
5. Create your first user (Authentication → Users → Add user), then promote them with `supabase/migrations/002_admin_setup_example.sql`.
6. RLS is enabled by the migration: public read on listings, own-row access for private data, admin writes only via `admin_roles`. The service-role key bypasses RLS and is used **only** in server code (`src/lib/supabase.ts` → `createSupabaseAdmin`), never shipped to the browser.

## Vercel deployment

1. Push to GitHub, import the repo in Vercel.
2. Set env vars: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `CRON_SECRET` (long random string), `NEXT_PUBLIC_SITE_URL` (your domain).
3. `vercel.json` already schedules `/api/cron/sync` every 6 hours. Vercel automatically sends `Authorization: Bearer $CRON_SECRET`, which the route verifies.
4. Optional: set up a *Supabase Cron* (pg_cron + pg_net) alternative pointing at the same endpoint if you prefer DB-driven scheduling — one scheduler is enough.

## Data sources & adapters

Adapters live in `src/lib/sources/`. Each wraps one official source with `fetchItems()` returning normalised items. RSS/Atom feeds are parsed dependency-free; sources without a public feed/API are attempted against their official homepage and **report an error instead of inventing listings**. To add a source: copy an adapter, point it at the official feed/API, register it in `src/lib/sources/index.ts`, and add a row to `sources`. See [CONTRIBUTING.md](CONTRIBUTING.md).

Refresh cadence (encoded in source rows): bounties 3h · jobs/internships/hackathons/testnets/quests 6h · grants/events 12h · deadline checks hourly (computed at read time) · full verification daily.

## API

- `GET /api/opportunities?q=&category=&ecosystem=&sort=` — public JSON board (same filter engine as the UI).
- `GET /api/calendar/<slug>.ics` — downloadable deadline file.
- `GET /api/health` — `{ supabaseConfigured, demoMode, opportunities, lastSyncedAt }`.
- `GET/POST /api/cron/sync` — protected (`CRON_SECRET`); runs all adapters, writes `sync_logs` when the service role is configured.

## Project structure

```
src/app/            routes (pages, api, sitemap, robots)
src/components/     Header/Footer, OpportunityCard, FilterPanel, ListingExplorer, admin shell…
src/lib/            types, categories, seed (demo), data access, search engine, deadlines, store, sources/
supabase/migrations/ PostgreSQL schema + RLS
```

## Security notes

Server-side role checks + RLS (never client-only), safe-URL validation on submissions (React Hook Form + Zod, `https` URLs), rate-limit friendly external fetching (8s timeouts, honest UA), secrets only in server env vars, cron endpoint requires `CRON_SECRET` in production.

## Licence

MIT — see [LICENSE](LICENSE).

# Contributing to Dotspot

Thanks for helping builders find work. The most valuable contributions are **new source adapters** and bug fixes.

## Running locally

```bash
npm install
cp .env.example .env.local   # empty values = demo dataset
npm run dev
```

## Adding a source adapter (the important part)

Dotspot only aggregates data it's allowed to access. When adding a programme:

1. Use only its **official public API or RSS feed**, or its official public programme page. Never bypass authentication, CAPTCHAs, paywalls or robots restrictions.
2. Create/extend an adapter in `src/lib/sources/`:

```ts
// src/lib/sources/index.ts — register the feed (preferred)
const FEED_OVERRIDES = { myprogramme: "https://official.example/feed.xml" };
```

For APIs, write a typed `fetchItems()` (see `createFeedAdapter` in `adapter.ts`) that returns `{ title, url, description? }` items. Your adapter must:
- normalise into the unified shape (title, organisation, category, source + application URLs, deadlines in UTC, reward exactly as officially stated — never estimate);
- return an `error` instead of invented items when the source is unreachable or unparseable;
- respect timeouts and identify itself honestly in the User-Agent.

3. Add the source to `supabase/migrations/001_initial_schema.sql` seed rows (or PR an additional migration) with its refresh cadence: bounties 3h, jobs/hackathons 6h, grants/events 12h.
4. Dedupe by `dedupe_hash = hash(source_url + title)`; expired listings are archived, never deleted.

## Code standards

- TypeScript strict; keep `npm run typecheck` and `npm run build` green.
- Server components fetch data via `src/lib/data.ts`; client components never call Supabase admin APIs.
- New interactive UI must work with the keyboard, have accessible labels, and handle loading/empty/error states.
- Don't commit secrets or `.env.local`.

## Reporting issues

Use the issue templates: bug reports need reproduction steps; source requests need the official programme URL and its feed/API documentation link.

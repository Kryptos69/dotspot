# Source adapters

Every source gets one adapter in `src/lib/sources/`. Contract:

```ts
interface SourceAdapter {
  source: SourceInfo;
  fetchItems(): Promise<{ discovered: number; items: {title,url,description?}[]; error?: string }>;
}
```

Rules (enforced by review):
- Official public API/RSS/pages only. No auth/CAPTCHA/paywall bypass, no reselling of scraped data.
- On any failure return `error` and zero updates — the sync engine preserves last-good DB rows and logs the failure. **Never fabricate listings to look successful.**
- Rewards/deadlines are copied from the source verbatim; missing deadlines stay `null` (rolling/unconfirmed), never inferred.
- Upserts dedupe on `dedupe_hash`; expired items set status to closed/archived, never deleted.

Initial registrations (see `src/lib/sources/index.ts`): ETHGlobal, DoraHacks, Gitcoin, Superteam Earn, Web3.career, official foundation/programme pages, community submissions. Where a programme publishes an official feed, add it to `FEED_OVERRIDES`; where it publishes a public API, add a typed adapter next to `adapter.ts`.

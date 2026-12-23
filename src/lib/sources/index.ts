import { SEED_SOURCES } from "../seed";
import { createFeedAdapter, type SourceAdapter } from "./adapter";

/**
 * Source adapters — one per integration.
 *
 * Honesty rules enforced here:
 * - Only official public pages/feeds/APIs are fetched. No scraping behind auth,
 *   CAPTCHAs or paywalls.
 * - If a source exposes no feed/API, its adapter fetches the official homepage,
 *   finds no items, and reports an error instead of inventing listings.
 * - A failed sync NEVER overwrites last-good data and is reported as failed.
 *
 * To wire a real programme in: give its SourceInfo a `feedUrl` (official RSS) or
 * replace createFeedAdapter with a typed client for its official public API.
 */
const FEED_OVERRIDES: Record<string, string> = {
  // Add official RSS/API endpoints here as programmes publish them, e.g.:
  // gitcoin: "https://…official feed…",
};

export function getAdapters(): SourceAdapter[] {
  return SEED_SOURCES.filter((s) => s.enabled).map((s) =>
    createFeedAdapter({ ...s, feedUrl: FEED_OVERRIDES[s.id] ?? s.feedUrl }, FEED_OVERRIDES[s.id] ?? s.feedUrl ?? s.homepage)
  );
}

export interface SyncReport {
  source: string;
  success: boolean;
  discovered: number;
  updated: number;
  rejected: number;
  durationMs: number;
  error?: string;
  attemptedAt: string;
}

export async function runAllSyncs(): Promise<SyncReport[]> {
  const reports: SyncReport[] = [];
  for (const adapter of getAdapters()) {
    const started = Date.now();
    const { discovered, items, error } = await adapter.fetchItems();
    const updated = error ? 0 : items.length;
    reports.push({
      source: adapter.source.name,
      success: !error,
      discovered,
      updated,
      rejected: Math.max(0, discovered - items.length),
      durationMs: Date.now() - started,
      error,
      attemptedAt: new Date().toISOString(),
    });
  }
  return reports;
}

import type { SourceInfo } from "../types";

export interface SourceAdapter {
  source: SourceInfo;
  /** Fetch + parse the source. Must never bypass auth/CAPTCHA/paywalls — official feeds/pages only. */
  fetchItems: () => Promise<{ discovered: number; items: Array<{ title: string; url: string; description?: string }>; error?: string }>;
}

function stripTags(xml: string): string {
  return xml.replace(/<!\[CDATA\[|\]\]>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

/** Minimal, dependency-free RSS/Atom item extractor used by feed-based adapters. */
export function parseFeed(xml: string): Array<{ title: string; url: string; description?: string }> {
  const items: Array<{ title: string; url: string; description?: string }> = [];
  const blocks = xml.match(/<item[\s>][\s\S]*?<\/item>|<entry[\s>][\s\S]*?<\/entry>/g) ?? [];
  for (const block of blocks.slice(0, 100)) {
    const title = stripTags(block.match(/<title[^>]*>([\s\S]*?)<\/title>/)?.[1] ?? "");
    const url = block.match(/<link[^>]*href="([^"]+)"/)?.[1] ?? stripTags(block.match(/<link[^>]*>([\s\S]*?)<\/link>/)?.[1] ?? block.match(/<guid[^>]*>([\s\S]*?)<\/guid>/)?.[1] ?? "");
    const description = stripTags(block.match(/<description[^>]*>([\s\S]*?)<\/description>|<summary[^>]*>([\s\S]*?)<\/summary>/)?.[1] ?? block.match(/<description[^>]*>([\s\S]*?)<\/description>|<summary[^>]*>([\s\S]*?)<\/summary>/)?.[2] ?? "").slice(0, 600);
    if (title && url) items.push({ title, url, description: description || undefined });
  }
  return items;
}

export async function fetchWithTimeout(url: string, ms = 8000): Promise<string> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    const res = await fetch(url, { signal: ctrl.signal, headers: { "User-Agent": "Dotspot/1.0 (+https://dotspot.example; open-source opportunity aggregator)" }, redirect: "follow" });
    if (!res.ok) throw new Error(`HTTP ${res.status} from ${url}`);
    return await res.text();
  } finally { clearTimeout(t); }
}

/**
 * Generic RSS adapter factory. Each concrete source in ./index.ts supplies its
 * official feed URL (or homepage, in which case fetching is attempted and any
 * failure is reported honestly — the last good data in the DB is preserved).
 */
export function createFeedAdapter(source: SourceInfo, feedUrl: string): SourceAdapter {
  return {
    source,
    async fetchItems() {
      try {
        const xml = await fetchWithTimeout(feedUrl);
        const items = parseFeed(xml);
        if (!items.length) return { discovered: 0, items: [], error: "Feed reachable but contained no parseable items (may be HTML, not RSS). Configure an official RSS/API feed for this source." };
        return { discovered: items.length, items };
      } catch (e) {
        return { discovered: 0, items: [], error: e instanceof Error ? e.message : "Fetch failed" };
      }
    },
  };
}

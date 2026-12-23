"use client";
import { useEffect, useState } from "react";
import { SEED_OPPORTUNITIES } from "./seed";
import type { Opportunity } from "./types";

/** Client-side loader used by account pages (saved, calendar, recommendations). Falls back to the seed dataset if the API is unreachable. */
export function useOpportunities() {
  const [opportunities, setOpportunities] = useState<Opportunity[]>(SEED_OPPORTUNITIES);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let cancelled = false;
    fetch("/api/opportunities")
      .then((r) => r.json())
      .then((data) => {
        if (cancelled || !Array.isArray(data?.opportunities)) return;
        // API returns a light projection; merge with seed for full records when slugs match, else map projection.
        const bySlug = new Map(SEED_OPPORTUNITIES.map((o) => [o.slug, o]));
        const merged: Opportunity[] = data.opportunities.map((p: Record<string, unknown>) => {
          const base = bySlug.get(String(p.slug));
          if (base) return base;
          return {
            id: String(p.slug), slug: String(p.slug), title: String(p.title ?? ""), description: "", organisation: String(p.organisation ?? ""),
            category: p.category as Opportunity["category"], sourceName: "API", sourceId: "api",
            sourceUrl: String(p.sourceUrl ?? "#"), applicationUrl: String(p.applicationUrl ?? "#"),
            ecosystems: (p.ecosystems as string[]) ?? [], skills: (p.skills as string[]) ?? [],
            experienceLevel: "any", beginnerFriendly: false, locationType: (p.locationType as Opportunity["locationType"]) ?? "remote",
            locationLabel: String(p.locationLabel ?? "Remote"), countries: (p.countries as string[]) ?? ["Worldwide"],
            rewardType: "none", rewardLabel: p.rewardLabel ? String(p.rewardLabel) : undefined,
            rewardMin: p.rewardMin ? Number(p.rewardMin) : undefined, rewardMax: p.rewardMax ? Number(p.rewardMax) : undefined,
            applicationStart: new Date().toISOString(), applicationDeadline: p.applicationDeadline ? String(p.applicationDeadline) : null,
            verificationStatus: (p.verificationStatus as Opportunity["verificationStatus"]) ?? "unverified",
            lastVerifiedAt: new Date().toISOString(), lastSyncedAt: new Date().toISOString(), createdAt: new Date().toISOString(),
          };
        });
        setOpportunities(merged.length ? merged : SEED_OPPORTUNITIES);
      })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);
  return { opportunities, loading };
}

export function useRequireUser() {
  // Evaluated client-side after hydration; server-side enforcement happens via Supabase RLS + API auth.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return ready;
}

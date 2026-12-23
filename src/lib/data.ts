import type { Opportunity } from "./types";
import { SEED_OPPORTUNITIES } from "./seed";
import { createSupabaseServer, isSupabaseConfigured } from "./supabase";
import { deadlineStatus } from "./deadlines";

/**
 * Data access layer.
 * - When Supabase is configured: reads the `opportunities` table (RLS-protected, public-read policy).
 * - Otherwise: returns the clearly-labelled development demo dataset.
 * The UI always consumes this layer — no component talks to Supabase directly.
 */
export interface DataResult {
  opportunities: Opportunity[];
  demoMode: boolean;
  lastSyncedAt: string | null;
  error?: string;
}

function mapRow(r: Record<string, unknown>): Opportunity {
  return {
    id: String(r.id),
    slug: String(r.slug),
    title: String(r.title ?? ""),
    description: String(r.description ?? ""),
    organisation: String(r.organisation ?? ""),
    category: String(r.category_slug ?? "hackathons") as Opportunity["category"],
    sourceName: String(r.source_name ?? "Supabase"),
    sourceId: String(r.source_id ?? "supabase"),
    sourceUrl: String(r.source_url ?? "#"),
    applicationUrl: String(r.application_url ?? "#"),
    ecosystems: (r.blockchain_ecosystems as string[]) ?? [],
    skills: (r.skills as string[]) ?? [],
    experienceLevel: (r.experience_level as Opportunity["experienceLevel"]) ?? "any",
    beginnerFriendly: Boolean(r.beginner_friendly),
    locationType: (r.location_type as Opportunity["locationType"]) ?? "remote",
    locationLabel: String(r.location_label ?? "Remote"),
    countries: (r.countries as string[]) ?? ["Worldwide"],
    rewardType: String(r.reward_type ?? "none"),
    rewardMin: r.reward_min ? Number(r.reward_min) : undefined,
    rewardMax: r.reward_max ? Number(r.reward_max) : undefined,
    rewardCurrency: String(r.reward_currency ?? "USD"),
    rewardLabel: r.reward_label ? String(r.reward_label) : undefined,
    applicationStart: String(r.application_start ?? new Date().toISOString()),
    applicationDeadline: r.application_deadline ? String(r.application_deadline) : null,
    eventStart: r.event_start ? String(r.event_start) : null,
    eventEnd: r.event_end ? String(r.event_end) : null,
    verificationStatus: (r.verification_status as Opportunity["verificationStatus"]) ?? "unverified",
    lastVerifiedAt: String(r.last_verified_at ?? new Date().toISOString()),
    lastSyncedAt: String(r.last_synced_at ?? r.updated_at ?? new Date().toISOString()),
    createdAt: String(r.created_at ?? new Date().toISOString()),
    featured: Boolean(r.featured),
  };
}

export async function getOpportunities(): Promise<DataResult> {
  if (isSupabaseConfigured) {
    try {
      const supabase = createSupabaseServer();
      if (supabase) {
        const { data, error } = await supabase
          .from("opportunities")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(500);
        if (error) throw error;
        const opportunities = (data ?? []).map(mapRow);
        const lastSyncedAt = opportunities.reduce<string | null>((acc, o) => (!acc || o.lastSyncedAt > acc ? o.lastSyncedAt : acc), null);
        return { opportunities, demoMode: false, lastSyncedAt };
      }
    } catch (e) {
      return { opportunities: SEED_OPPORTUNITIES, demoMode: true, lastSyncedAt: null, error: e instanceof Error ? e.message : "Supabase query failed — showing demo dataset." };
    }
  }
  const lastSyncedAt = SEED_OPPORTUNITIES.reduce((acc, o) => (o.lastSyncedAt > acc ? o.lastSyncedAt : acc), "");
  return { opportunities: SEED_OPPORTUNITIES, demoMode: true, lastSyncedAt };
}

export async function getOpportunityBySlug(slug: string): Promise<{ opportunity: Opportunity | null; demoMode: boolean }> {
  const { opportunities, demoMode } = await getOpportunities();
  return { opportunity: opportunities.find((o) => o.slug === slug) ?? null, demoMode };
}

export function activeOpportunities(list: Opportunity[]): Opportunity[] {
  return list.filter((o) => deadlineStatus(o) !== "closed");
}

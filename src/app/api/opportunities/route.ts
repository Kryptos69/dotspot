import { NextResponse } from "next/server";
import { getOpportunities } from "@/lib/data";
import { applyFilters, paramsToFilters } from "@/lib/search";

export const dynamic = "force-dynamic";

/** Public JSON API: GET /api/opportunities?q=solana&category=bounties&sort=deadline */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const { opportunities, demoMode, lastSyncedAt } = await getOpportunities();
  const filters = paramsToFilters(searchParams);
  const results = applyFilters(opportunities, filters);
  return NextResponse.json({
    count: results.length,
    demoMode,
    lastSyncedAt,
    opportunities: results.map((o) => ({
      slug: o.slug, title: o.title, organisation: o.organisation, category: o.category,
      ecosystems: o.ecosystems, skills: o.skills, locationType: o.locationType, locationLabel: o.locationLabel,
      countries: o.countries, rewardLabel: o.rewardLabel, rewardMin: o.rewardMin, rewardMax: o.rewardMax,
      applicationDeadline: o.applicationDeadline, verificationStatus: o.verificationStatus,
      applicationUrl: o.applicationUrl, sourceUrl: o.sourceUrl, url: `/opportunities/${o.slug}`,
    })),
  });
}

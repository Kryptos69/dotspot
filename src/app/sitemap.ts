import type { MetadataRoute } from "next";
import { getOpportunities } from "@/lib/data";
import { CATEGORIES } from "@/lib/categories";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const staticPaths = ["", "/discover", "/about", "/submit", "/contact", "/privacy", "/terms", "/calendar", ...CATEGORIES.map((c) => `/${c.slug}`)];
  const { opportunities } = await getOpportunities();
  return [
    ...staticPaths.map((p) => ({ url: `${base}${p}`, lastModified: new Date(), changeFrequency: p === "" ? "daily" as const : "weekly" as const })),
    ...opportunities.map((o) => ({ url: `${base}/opportunities/${o.slug}`, lastModified: new Date(o.lastVerifiedAt), changeFrequency: "daily" as const })),
  ];
}

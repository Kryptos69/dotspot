import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";

export const dynamic = "force-dynamic";

// In-memory sliding-window rate limit (per server instance; complements
// Vercel/WAF limits in production). 5 submissions / minute / IP.
const hits = new Map<string, number[]>();
function rateLimited(ip: string): boolean {
  const now = Date.now();
  const arr = (hits.get(ip) ?? []).filter((t) => now - t < 60000);
  if (arr.length >= 5) return true;
  arr.push(now);
  hits.set(ip, arr);
  return false;
}

const httpsUrl = (msg: string) =>
  z.string().trim().max(500).refine((v) => {
    try { return new URL(v).protocol === "https:"; } catch { return false; }
  }, msg);

const schema = z.object({
  title: z.string().trim().min(8).max(160),
  organisation: z.string().trim().min(2).max(120),
  category: z.enum(["hackathons", "grants", "bounties", "jobs", "internships", "ambassador", "testnets", "quests", "accelerators", "events", "scholarships", "open-source", "research", "bug-bounties"]),
  description: z.string().trim().min(40).max(4000),
  sourceUrl: httpsUrl("Official source URL must be https"),
  applicationUrl: httpsUrl("Application URL must be https"),
  deadline: z.string().trim().min(4).max(40),
  reward: z.string().trim().max(120).optional(),
  ecosystems: z.array(z.string().max(40)).max(8).default([]),
  skills: z.array(z.string().max(40)).max(12).default([]),
  locationType: z.enum(["remote", "onsite", "hybrid"]).default("remote"),
  country: z.string().trim().min(2).max(80),
});

/**
 * POST /api/submissions — validated community submissions.
 * Persists to Supabase `submissions` (status=pending) when configured;
 * in demo mode it validates and acknowledges without storage (the client
 * keeps a local copy). The official URL must be https; payloads are capped.
 */
export async function POST(request: Request) {
  const ip = (request.headers.get("x-forwarded-for") || "unknown").split(",")[0].trim();
  if (rateLimited(ip)) return NextResponse.json({ ok: false, error: "Too many submissions — please wait a minute." }, { status: 429 });

  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 }); }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Validation failed", issues: parsed.error.issues.map((i) => i.message) }, { status: 400 });
  }
  const v = parsed.data;

  if (!isSupabaseConfigured) return NextResponse.json({ ok: true, persisted: false, demoMode: true });

  const admin = createSupabaseAdmin();
  if (!admin) return NextResponse.json({ ok: false, error: "Server not configured" }, { status: 503 });

  const deadlineDate = Number.isNaN(Date.parse(v.deadline)) ? null : new Date(v.deadline).toISOString();
  const { error } = await admin.from("submissions").insert({
    title: v.title,
    organisation: v.organisation,
    category_slug: v.category,
    description: v.description,
    source_url: v.sourceUrl,
    application_url: v.applicationUrl,
    deadline: deadlineDate,
    reward: v.reward || null,
    ecosystems: v.ecosystems,
    skills: v.skills,
    location_type: v.locationType,
    country: v.country,
    status: "pending",
  });
  if (error) return NextResponse.json({ ok: false, error: "Could not store submission" }, { status: 500 });
  return NextResponse.json({ ok: true, persisted: true });
}

import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";

export const dynamic = "force-dynamic";

const hits = new Map<string, number[]>();
function rateLimited(ip: string): boolean {
  const now = Date.now();
  const arr = (hits.get(ip) ?? []).filter((t) => now - t < 60000);
  if (arr.length >= 10) return true;
  arr.push(now);
  hits.set(ip, arr);
  return false;
}

const schema = z.object({
  opportunitySlug: z.string().trim().min(1).max(120),
  opportunityTitle: z.string().trim().min(1).max(200),
  type: z.enum(["expired", "incorrect", "broken_link", "suspicious", "duplicate", "other"]),
  detail: z.string().trim().max(1000).default(""),
});

/** POST /api/reports — validated listing reports; persists when Supabase is configured. */
export async function POST(request: Request) {
  const ip = (request.headers.get("x-forwarded-for") || "unknown").split(",")[0].trim();
  if (rateLimited(ip)) return NextResponse.json({ ok: false, error: "Too many reports — please wait a minute." }, { status: 429 });

  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 }); }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ ok: false, error: "Validation failed" }, { status: 400 });

  if (!isSupabaseConfigured) return NextResponse.json({ ok: true, persisted: false, demoMode: true });
  const admin = createSupabaseAdmin();
  if (!admin) return NextResponse.json({ ok: false, error: "Server not configured" }, { status: 503 });

  const v = parsed.data;
  const { error } = await admin.from("reports").insert({
    opportunity_slug: v.opportunitySlug,
    type: v.type,
    detail: v.detail || v.type,
    status: "open",
  });
  if (error) return NextResponse.json({ ok: false, error: "Could not store report" }, { status: 500 });
  return NextResponse.json({ ok: true, persisted: true });
}

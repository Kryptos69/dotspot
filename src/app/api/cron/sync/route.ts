import { NextResponse } from "next/server";
import { runAllSyncs } from "@/lib/sources";
import { createSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * Protected sync endpoint. Vercel Cron calls this on the schedule in vercel.json.
 * Requires Authorization: Bearer <CRON_SECRET>. Without a configured secret the
 * endpoint stays closed in production; in local dev it still returns a report
 * (labelled demo) so the pipeline can be tested end-to-end.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET || "";
  const auth = request.headers.get("authorization") || "";
  const isDev = process.env.NODE_ENV !== "production";
  const demoUnconfigured = !isSupabaseConfigured && !secret;
  // Fail closed in production once Supabase is configured: a secret is required.
  // In pure demo mode (nothing configured) the read-only public-feed sync may run
  // unauthenticated so the pipeline can be exercised end-to-end; it never writes.
  if (!isDev && !demoUnconfigured && auth !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false, error: "Unauthorized — set CRON_SECRET and send Authorization: Bearer <secret>" }, { status: 401 });
  }
  if (secret && auth !== `Bearer ${secret}` && !demoUnconfigured) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const reports = await runAllSyncs();

  // Persist sync_logs when Supabase (service role) is configured. Failures are
  // logged as failures — last-good opportunity data is never touched here.
  let persisted = false;
  if (isSupabaseConfigured) {
    const admin = createSupabaseAdmin();
    if (admin) {
      const rows = reports.map((r) => ({
        source_name: r.source,
        success: r.success,
        records_discovered: r.discovered,
        records_updated: r.updated,
        records_rejected: r.rejected,
        duration_ms: r.durationMs,
        error: r.error ?? null,
        attempted_at: r.attemptedAt,
      }));
      const { error } = await admin.from("sync_logs").insert(rows);
      persisted = !error;
    }
  }

  return NextResponse.json({
    ok: reports.some((r) => r.success),
    demoMode: !isSupabaseConfigured,
    persistedToDatabase: persisted,
    note: persisted ? undefined : "Sync logs were not persisted — configure SUPABASE_SERVICE_ROLE_KEY to write sync_logs.",
    reports,
  });
}

export const POST = GET;

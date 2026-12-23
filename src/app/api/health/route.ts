import { NextResponse } from "next/server";
import { getOpportunities } from "@/lib/data";
import { isSupabaseConfigured } from "@/lib/supabase";
export const dynamic = "force-dynamic";
export async function GET() {
  const { opportunities, demoMode, lastSyncedAt } = await getOpportunities();
  return NextResponse.json({ ok: true, supabaseConfigured: isSupabaseConfigured, demoMode, opportunities: opportunities.length, lastSyncedAt, time: new Date().toISOString() });
}

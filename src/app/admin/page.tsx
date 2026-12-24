import Link from "next/link";
import { Activity, Database, Flag, ListChecks } from "lucide-react";
import { getOpportunities } from "@/lib/data";
import { SEED_SOURCES } from "@/lib/seed";
import { deadlineStatus, formatDateTime } from "@/lib/deadlines";
import { activeOpportunities } from "@/lib/data";

export default async function AdminDashboardPage() {
  const { opportunities, demoMode, lastSyncedAt } = await getOpportunities();
  const active = activeOpportunities(opportunities);
  const stats = [
    { label: "Total records", value: opportunities.length, icon: Database },
    { label: "Active opportunities", value: active.length, icon: Activity },
    { label: "Expired (archived)", value: opportunities.length - active.length, icon: ListChecks },
    { label: "Verified listings", value: opportunities.filter((o) => o.verificationStatus === "verified").length, icon: Activity },
    { label: "Ingestion sources", value: SEED_SOURCES.length, icon: Database },
    { label: "Closing within 7 days", value: active.filter((o) => ["closing-soon", "closing-3-days", "closing-today"].includes(deadlineStatus(o))).length, icon: Flag },
  ];
  return (
    <div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-neutral-200 p-5 dark:border-neutral-800">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-neutral-400"><s.icon size={13} /> {s.label}</p>
            <p className="mt-2 text-3xl font-bold tracking-tight text-ink dark:text-white">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-neutral-200 p-5 dark:border-neutral-800">
          <h2 className="font-semibold text-ink dark:text-white">Platform health</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-neutral-400">Dataset</dt><dd className="font-medium text-ink dark:text-white">{demoMode ? "Demo (Supabase unconfigured)" : "Live (Supabase)"}</dd></div>
            <div className="flex justify-between"><dt className="text-neutral-400">Last successful sync</dt><dd className="font-medium text-ink dark:text-white">{lastSyncedAt ? formatDateTime(lastSyncedAt) : "—"}</dd></div>
            <div className="flex justify-between"><dt className="text-neutral-400">Stale listings</dt><dd className="font-medium text-ink dark:text-white">{opportunities.filter((o) => o.verificationStatus === "stale").length}</dd></div>
            <div className="flex justify-between"><dt className="text-neutral-400">Unverified</dt><dd className="font-medium text-ink dark:text-white">{opportunities.filter((o) => o.verificationStatus === "unverified").length}</dd></div>
          </dl>
        </div>
        <div className="rounded-2xl border border-neutral-200 p-5 dark:border-neutral-800">
          <h2 className="font-semibold text-ink dark:text-white">Quick actions</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link className="font-medium text-accent hover:underline dark:text-neutral-400" href="/admin/sync-logs">Trigger / inspect syncs →</Link></li>
            <li><Link className="font-medium text-accent hover:underline dark:text-neutral-400" href="/admin/moderation">Review submission queue →</Link></li>
            <li><Link className="font-medium text-accent hover:underline dark:text-neutral-400" href="/admin/reports">Review user reports →</Link></li>
            <li><Link className="font-medium text-accent hover:underline dark:text-neutral-400" href="/admin/sources">Manage sources →</Link></li>
          </ul>
        </div>
        <div className="rounded-2xl border border-neutral-200 p-5 dark:border-neutral-800">
          <h2 className="font-semibold text-ink dark:text-white">Recent activity</h2>
          <ul className="mt-3 space-y-2 text-sm text-neutral-500">
            {[...opportunities].sort((a, b) => +new Date(b.lastSyncedAt) - +new Date(a.lastSyncedAt)).slice(0, 4).map((o) => (
              <li key={o.id} className="flex justify-between gap-3"><span className="truncate font-medium text-ink dark:text-white">{o.title}</span><span className="shrink-0 text-xs">{formatDateTime(o.lastSyncedAt)}</span></li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

import { SEED_SOURCES } from "@/lib/seed";
import { formatDateTime } from "@/lib/deadlines";
import { Badge } from "@/components/ui";

export default function AdminSourcesPage() {
  return (
    <div>
      <p className="max-w-3xl text-sm leading-relaxed text-neutral-500">
        Each source has its own adapter (fetch → parse → normalise → validate → dedupe → upsert). Adapters only use official public feeds/pages — never anything behind auth, CAPTCHAs or paywalls. A failed sync preserves last-good data and is flagged here, never hidden.
      </p>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {SEED_SOURCES.map((s) => (
          <div key={s.id} className="rounded-2xl border border-neutral-200 p-5 dark:border-neutral-800">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-semibold text-ink dark:text-white">{s.name}</h2>
                <a href={s.homepage} target="_blank" rel="noopener noreferrer" className="text-xs text-accent hover:underline dark:text-emerald-400">{s.homepage}</a>
              </div>
              <Badge className={s.enabled ? "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300" : "bg-neutral-100 text-neutral-500 ring-neutral-500/20 dark:bg-neutral-800"}>{s.enabled ? "Enabled" : "Paused"}</Badge>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              <div><dt className="text-xs text-neutral-400">Mode</dt><dd className="font-medium capitalize text-ink dark:text-white">{s.kind}</dd></div>
              <div><dt className="text-xs text-neutral-400">Refresh</dt><dd className="font-medium text-ink dark:text-white">Every {s.refreshHours}h</dd></div>
              <div><dt className="text-xs text-neutral-400">Last success</dt><dd className="font-medium text-ink dark:text-white">{formatDateTime(s.lastSuccessfulSync)}</dd></div>
              <div><dt className="text-xs text-neutral-400">Last attempt</dt><dd className="font-medium text-ink dark:text-white">{formatDateTime(s.lastAttemptedSync)}</dd></div>
              <div><dt className="text-xs text-neutral-400">Discovered / updated</dt><dd className="font-medium text-ink dark:text-white">{s.discovered} / {s.updated}</dd></div>
              <div><dt className="text-xs text-neutral-400">Rejected</dt><dd className="font-medium text-ink dark:text-white">{s.rejected}</dd></div>
            </dl>
            {s.lastError && <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700 dark:bg-red-500/10 dark:text-red-300" role="alert">{s.lastError}</p>}
            <p className="mt-3 text-xs text-neutral-400">Duration {s.syncDurationMs ?? "—"}ms · Adapter: <code className="rounded bg-neutral-100 px-1 dark:bg-neutral-800">src/lib/sources</code></p>
          </div>
        ))}
      </div>
    </div>
  );
}

"use client";
import { useState } from "react";
import { Play, RefreshCw } from "lucide-react";
import { SEED_SOURCES } from "@/lib/seed";
import { formatDateTime } from "@/lib/deadlines";
import { Button } from "@/components/ui";
import { cn } from "@/lib/utils";

interface Report { source: string; success: boolean; discovered: number; updated: number; rejected: number; durationMs: number; error?: string; attemptedAt: string }

export default function AdminSyncLogsPage() {
  const [running, setRunning] = useState(false);
  const [reports, setReports] = useState<Report[] | null>(null);
  const [note, setNote] = useState("");

  const trigger = async () => {
    setRunning(true); setNote("");
    try {
      const res = await fetch("/api/cron/sync");
      const data = await res.json();
      setReports(Array.isArray(data.reports) ? data.reports : []);
      setNote(data.persistedToDatabase ? "Results written to sync_logs." : "Demo/report mode — results shown here; configure SUPABASE_SERVICE_ROLE_KEY to persist sync_logs.");
    } catch {
      setReports([]); setNote("Sync request failed to reach the server. Check /api/health.");
    } finally { setRunning(false); }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-2xl text-sm text-neutral-500">Vercel Cron calls <code className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs dark:bg-neutral-800">/api/cron/sync</code> every 6 hours (see vercel.json). Manually triggering runs the same protected pipeline. Failed sources keep last-good data and report failure honestly.</p>
        <Button onClick={trigger} disabled={running}><Play size={15} /> {running ? "Syncing…" : "Trigger manual sync"}</Button>
      </div>
      {note && <p role="status" className="mt-4 rounded-xl bg-neutral-50 px-4 py-2.5 text-sm text-neutral-600 dark:bg-neutral-900 dark:text-neutral-300">{note}</p>}

      {reports && (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-neutral-200 dark:border-neutral-800">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-neutral-200 bg-neutral-50 text-xs uppercase tracking-wide text-neutral-400 dark:border-neutral-800 dark:bg-neutral-900">
              <tr><th className="px-4 py-3">Source</th><th className="px-4 py-3">Result</th><th className="px-4 py-3">Discovered</th><th className="px-4 py-3">Updated</th><th className="px-4 py-3">Rejected</th><th className="px-4 py-3">Duration</th><th className="px-4 py-3">Attempted</th><th className="px-4 py-3">Error</th></tr>
            </thead>
            <tbody>
              {reports.map((r) => (
                <tr key={r.source} className="border-b border-neutral-100 last:border-0 dark:border-neutral-900">
                  <td className="px-4 py-3 font-medium text-ink dark:text-white">{r.source}</td>
                  <td className="px-4 py-3"><span className={cn("rounded-full px-2 py-0.5 text-xs font-medium", r.success ? "bg-neutral-50 text-neutral-700 dark:bg-neutral-500/10 dark:text-neutral-300" : "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300")}>{r.success ? "Success" : "Failed"}</span></td>
                  <td className="px-4 py-3">{r.discovered}</td><td className="px-4 py-3">{r.updated}</td><td className="px-4 py-3">{r.rejected}</td>
                  <td className="px-4 py-3">{r.durationMs}ms</td><td className="px-4 py-3">{formatDateTime(r.attemptedAt)}</td>
                  <td className="max-w-[260px] px-4 py-3 text-xs text-red-600 dark:text-red-300">{r.error || "—"}</td>
                </tr>
              ))}
              {reports.length === 0 && <tr><td colSpan={8} className="px-4 py-8 text-center text-neutral-400">No reports returned.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      <h2 className="mt-10 flex items-center gap-2 text-lg font-semibold text-ink dark:text-white"><RefreshCw size={17} className="text-accent" /> Last recorded state per source</h2>
      <div className="mt-4 overflow-x-auto rounded-2xl border border-neutral-200 dark:border-neutral-800">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-neutral-200 bg-neutral-50 text-xs uppercase tracking-wide text-neutral-400 dark:border-neutral-800 dark:bg-neutral-900">
            <tr><th className="px-4 py-3">Source</th><th className="px-4 py-3">Last success</th><th className="px-4 py-3">Last attempt</th><th className="px-4 py-3">Discovered</th><th className="px-4 py-3">Updated</th><th className="px-4 py-3">Rejected</th><th className="px-4 py-3">Duration</th></tr>
          </thead>
          <tbody>
            {SEED_SOURCES.map((s) => (
              <tr key={s.id} className="border-b border-neutral-100 last:border-0 dark:border-neutral-900">
                <td className="px-4 py-3 font-medium text-ink dark:text-white">{s.name}</td>
                <td className="px-4 py-3">{formatDateTime(s.lastSuccessfulSync)}</td>
                <td className="px-4 py-3">{formatDateTime(s.lastAttemptedSync)}</td>
                <td className="px-4 py-3">{s.discovered}</td><td className="px-4 py-3">{s.updated}</td><td className="px-4 py-3">{s.rejected}</td>
                <td className="px-4 py-3">{s.syncDurationMs ? `${s.syncDurationMs}ms` : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

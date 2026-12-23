"use client";
import { useStore } from "@/lib/store";
import { formatDateTime } from "@/lib/deadlines";
import { Button } from "@/components/ui";
import { cn } from "@/lib/utils";
import Link from "next/link";

const LABEL: Record<string, string> = { expired: "Expired", incorrect: "Incorrect details", broken_link: "Broken link", suspicious: "Suspicious", duplicate: "Duplicate", other: "Other" };

export default function AdminReportsPage() {
  const { reports, resolveReport } = useStore();
  return (
    <div>
      <p className="text-sm text-neutral-500">User reports about expired listings, incorrect details, broken links, suspicious opportunities and duplicates. Resolving a report here updates its status; apply corrections to the listing via the source re-sync or edit in Supabase.</p>
      {reports.length === 0 ? (
        <div className="mt-6 rounded-3xl border border-dashed border-neutral-300 px-6 py-14 text-center dark:border-neutral-700">
          <p className="font-semibold text-ink dark:text-white">No reports yet</p>
          <p className="mt-1 text-sm text-neutral-500">Reports filed from any opportunity’s “Report an issue” action appear here.</p>
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {reports.map((r) => (
            <li key={r.id} className="rounded-2xl border border-neutral-200 p-5 dark:border-neutral-800">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-medium text-ink dark:text-white">{LABEL[r.type] ?? r.type} — <Link href={`/opportunities/${r.opportunitySlug}`} className="text-accent hover:underline dark:text-emerald-400">{r.opportunityTitle}</Link></p>
                  <p className="mt-1 text-sm text-neutral-500">{r.detail}</p>
                  <p className="mt-1 text-xs text-neutral-400">{formatDateTime(r.createdAt)}</p>
                </div>
                <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset capitalize", r.status === "open" ? "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300" : r.status === "resolved" ? "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300" : "bg-neutral-100 text-neutral-500 ring-neutral-500/20 dark:bg-neutral-800")}>{r.status}</span>
              </div>
              {r.status === "open" && (
                <div className="mt-3 flex gap-2">
                  <Button onClick={() => resolveReport(r.id, "resolved")}>Mark resolved</Button>
                  <Button variant="secondary" onClick={() => resolveReport(r.id, "dismissed")}>Dismiss</Button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

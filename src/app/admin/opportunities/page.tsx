import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { getOpportunities } from "@/lib/data";
import { categoryBySlug } from "@/lib/categories";
import { deadlineStatus, formatDate, STATUS_META } from "@/lib/deadlines";
import { Badge } from "@/components/ui";

export default async function AdminOpportunitiesPage() {
  const { opportunities, demoMode } = await getOpportunities();
  return (
    <div>
      <p className="text-sm text-neutral-500">{opportunities.length} records{demoMode ? " · demo dataset (connect Supabase to edit live rows)" : ""}. In production, edits write through RLS-protected admin policies; featured flags are managed here.</p>
      <div className="mt-5 overflow-x-auto rounded-2xl border border-neutral-200 dark:border-neutral-800">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-neutral-200 bg-neutral-50 text-xs uppercase tracking-wide text-neutral-400 dark:border-neutral-800 dark:bg-neutral-900">
            <tr><th className="px-4 py-3 font-semibold">Title</th><th className="px-4 py-3 font-semibold">Category</th><th className="px-4 py-3 font-semibold">Status</th><th className="px-4 py-3 font-semibold">Verification</th><th className="px-4 py-3 font-semibold">Deadline</th><th className="px-4 py-3 font-semibold">Featured</th><th className="px-4 py-3 font-semibold">Links</th></tr>
          </thead>
          <tbody>
            {opportunities.map((o) => {
              const st = deadlineStatus(o);
              return (
                <tr key={o.id} className="border-b border-neutral-100 last:border-0 dark:border-neutral-900">
                  <td className="px-4 py-3"><Link href={`/opportunities/${o.slug}`} className="font-medium text-ink hover:text-accent dark:text-white">{o.title}</Link><span className="block text-xs text-neutral-400">{o.organisation} · {o.sourceName}</span></td>
                  <td className="px-4 py-3">{categoryBySlug(o.category)?.label}</td>
                  <td className="px-4 py-3"><Badge className={STATUS_META[st].tone}>{STATUS_META[st].label}</Badge></td>
                  <td className="px-4 py-3 capitalize">{o.verificationStatus.replace("_", " ")}</td>
                  <td className="px-4 py-3">{o.applicationDeadline ? formatDate(o.applicationDeadline) : "Rolling"}</td>
                  <td className="px-4 py-3">{o.featured ? "★ Yes" : "—"}</td>
                  <td className="px-4 py-3">
                    <span className="flex gap-2">
                      <a href={o.sourceUrl} target="_blank" rel="noopener noreferrer" aria-label={`Source for ${o.title}`} className="text-neutral-400 hover:text-accent"><ExternalLink size={15} /></a>
                      <a href={o.applicationUrl} target="_blank" rel="noopener noreferrer" aria-label={`Apply link for ${o.title}`} className="text-neutral-400 hover:text-accent"><ExternalLink size={15} /></a>
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

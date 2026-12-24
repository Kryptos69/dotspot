"use client";
import { useState } from "react";
import { Check, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { categoryBySlug } from "@/lib/categories";
import { formatDate } from "@/lib/deadlines";
import { Button, Input } from "@/components/ui";
import { cn } from "@/lib/utils";
import Link from "next/link";

export default function AdminModerationPage() {
  const { submissions, updateSubmission, pushNotification } = useStore();
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [tab, setTab] = useState<"pending" | "approved" | "rejected" | "all">("pending");
  const filtered = submissions.filter((s) => tab === "all" || s.status === tab);

  const act = (id: string, status: "approved" | "rejected") => {
    const sub = submissions.find((s) => s.id === id);
    updateSubmission(id, { status, reviewerNote: notes[id] || undefined });
    if (sub) pushNotification({ title: status === "approved" ? "Submission approved" : "Submission rejected", body: `“${sub.title}” was ${status}.`, kind: "submission", href: "/my-submissions" });
  };

  return (
    <div>
      <p className="max-w-3xl text-sm text-neutral-500">Community submissions never publish automatically. Approve only after checking the official source, application URL and deadline. Decisions notify the submitter. In production these actions run server-side behind the admin role (see README).</p>
      <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="Filter submissions">
        {(["pending", "approved", "rejected", "all"] as const).map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={cn("rounded-full border px-4 py-1.5 text-sm font-medium capitalize", tab === t ? "border-ink bg-ink text-white dark:border-white dark:bg-white dark:text-ink" : "border-neutral-300 text-neutral-600 dark:border-neutral-700 dark:text-neutral-300")}>
            {t} {t !== "all" && `(${submissions.filter((s) => s.status === t).length})`}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-6 rounded-3xl border border-dashed border-neutral-300 px-6 py-14 text-center dark:border-neutral-700">
          <p className="font-semibold text-ink dark:text-white">Queue is empty</p>
          <p className="mt-1 text-sm text-neutral-500">No {tab} submissions. New community submissions from <Link className="font-medium text-accent" href="/submit">/submit</Link> will appear here instantly.</p>
        </div>
      ) : (
        <ul className="mt-6 space-y-4">
          {filtered.map((s) => (
            <li key={s.id} className="rounded-2xl border border-neutral-200 p-5 dark:border-neutral-800">
              <div className="flex flex-wrap justify-between gap-3">
                <div>
                  <p className="font-semibold text-ink dark:text-white">{s.title}</p>
                  <p className="text-sm text-neutral-500">{s.organisation} · {categoryBySlug(s.category)?.label} · by {s.submittedBy}</p>
                </div>
                <span className={cn("h-fit rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset capitalize", s.status === "pending" ? "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300" : s.status === "approved" ? "bg-neutral-50 text-neutral-700 ring-neutral-600/20 dark:bg-neutral-500/10 dark:text-neutral-300" : "bg-red-50 text-red-700 ring-red-600/20 dark:bg-red-500/10 dark:text-red-300")}>{s.status}</span>
              </div>
              <p className="mt-2 line-clamp-3 text-sm text-neutral-500">{s.description}</p>
              <dl className="mt-3 grid gap-1 text-sm sm:grid-cols-2">
                <div><dt className="inline text-neutral-400">Source: </dt><dd className="inline"><a href={s.sourceUrl} target="_blank" rel="noopener noreferrer" className="break-all font-medium text-accent hover:underline dark:text-neutral-400">{s.sourceUrl}</a></dd></div>
                <div><dt className="inline text-neutral-400">Apply: </dt><dd className="inline"><a href={s.applicationUrl} target="_blank" rel="noopener noreferrer" className="break-all font-medium text-accent hover:underline dark:text-neutral-400">{s.applicationUrl}</a></dd></div>
                <div><dt className="inline text-neutral-400">Deadline: </dt><dd className="inline font-medium text-ink dark:text-white">{formatDate(s.deadline)}</dd></div>
                <div><dt className="inline text-neutral-400">Reward: </dt><dd className="inline font-medium text-ink dark:text-white">{s.reward || "Unspecified"}</dd></div>
              </dl>
              {s.status === "pending" && (
                <div className="mt-4 space-y-3">
                  <Input value={notes[s.id] || ""} onChange={(e) => setNotes({ ...notes, [s.id]: e.target.value })} placeholder="Reviewer note for the submitter (optional)" aria-label={`Reviewer note for ${s.title}`} />
                  <div className="flex gap-2">
                    <Button onClick={() => act(s.id, "approved")}><Check size={15} /> Approve &amp; publish</Button>
                    <Button variant="danger" onClick={() => act(s.id, "rejected")}><X size={15} /> Reject</Button>
                  </div>
                </div>
              )}
              {s.reviewerNote && <p className="mt-3 text-sm text-neutral-500">Note: {s.reviewerNote}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

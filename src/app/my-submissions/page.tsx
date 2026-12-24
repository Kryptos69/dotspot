"use client";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { AuthGate } from "@/components/AuthGate";
import { Button } from "@/components/ui";
import { categoryBySlug } from "@/lib/categories";
import { formatDate } from "@/lib/deadlines";

const STATUS = {
  pending: "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300",
  approved: "bg-neutral-50 text-neutral-700 ring-neutral-600/20 dark:bg-neutral-500/10 dark:text-neutral-300",
  rejected: "bg-red-50 text-red-700 ring-red-600/20 dark:bg-red-500/10 dark:text-red-300",
} as const;

export default function MySubmissionsPage() {
  const { user, submissions } = useStore();
  if (!user) return <AuthGate title="My submissions" />;
  return (
    <AuthGate>
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-ink dark:text-white">My submissions</h1>
            <p className="mt-1 text-sm text-neutral-500">Submissions enter moderation before publishing. You’ll be notified of every decision.</p>
          </div>
          <Link href="/submit"><Button>Submit an opportunity</Button></Link>
        </div>
        {submissions.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-dashed border-neutral-300 px-6 py-14 text-center dark:border-neutral-700">
            <p className="font-semibold text-ink dark:text-white">No submissions yet</p>
            <p className="mt-1 text-sm text-neutral-500">Found a grant, hackathon or bounty we missed? Send it for review.</p>
          </div>
        ) : (
          <ul className="mt-8 space-y-3">
            {submissions.map((s) => (
              <li key={s.id} className="rounded-2xl border border-neutral-200 p-5 dark:border-neutral-800">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-ink dark:text-white">{s.title}</p>
                    <p className="text-sm text-neutral-500">{s.organisation} · {categoryBySlug(s.category)?.label} · Deadline {formatDate(s.deadline)}</p>
                  </div>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset capitalize ${STATUS[s.status]}`}>{s.status}</span>
                </div>
                {s.reviewerNote && <p className="mt-2 text-sm text-neutral-500">Moderator note: {s.reviewerNote}</p>}
                <p className="mt-2 text-xs text-neutral-400">Submitted {formatDate(s.submittedAt)} · <a className="hover:text-accent" href={s.applicationUrl} target="_blank" rel="noopener noreferrer">Official link</a></p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </AuthGate>
  );
}

"use client";
import Link from "next/link";
import { Bell, CheckCheck } from "lucide-react";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui";
import { formatDateTime } from "@/lib/deadlines";
import { cn } from "@/lib/utils";

const KIND_LABEL: Record<string, string> = { deadline: "Deadline", new: "New listing", submission: "Submission", saved: "Saved update", system: "System" };

export default function NotificationsPage() {
  const { notifications, markRead, markAllRead, user } = useStore();
  const unread = notifications.filter((n) => !n.read).length;
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-3xl font-bold tracking-tight text-ink dark:text-white"><Bell size={26} className="text-accent" /> Notifications</h1>
          <p className="mt-1 text-sm text-neutral-500">{unread ? `${unread} unread` : "All caught up"} · In-app delivery. Email digests are opt-in under Preferences.</p>
        </div>
        {unread > 0 && <Button variant="secondary" onClick={markAllRead}><CheckCheck size={15} /> Mark all read</Button>}
      </div>
      {!user && <p className="mt-4 rounded-xl bg-neutral-50 px-4 py-3 text-sm text-neutral-500 dark:bg-neutral-900">You’re browsing as a guest — <Link href="/login" className="font-medium text-accent">sign in</Link> to receive deadline reminders and new-listing alerts.</p>}
      <ul className="mt-6 space-y-3">
        {notifications.map((n) => (
          <li key={n.id} className={cn("rounded-2xl border p-5 transition", n.read ? "border-neutral-200 dark:border-neutral-800" : "border-neutral-200 bg-neutral-50/50 dark:border-neutral-500/30 dark:bg-neutral-500/5")}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-accent dark:text-neutral-400">{KIND_LABEL[n.kind] ?? n.kind}{!n.read && " · New"}</p>
                <p className="mt-1 font-semibold text-ink dark:text-white">{n.title}</p>
                <p className="mt-0.5 text-sm text-neutral-500 dark:text-neutral-400">{n.body}</p>
                <p className="mt-1.5 text-xs text-neutral-400">{formatDateTime(n.createdAt)}</p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-2">
                {n.href && <Link href={n.href} onClick={() => markRead(n.id)} className="text-sm font-medium text-accent hover:underline dark:text-neutral-400">View →</Link>}
                {!n.read && <button onClick={() => markRead(n.id)} className="text-xs font-medium text-neutral-500 hover:text-accent">Mark read</button>}
              </div>
            </div>
          </li>
        ))}
        {notifications.length === 0 && <li className="rounded-2xl border border-dashed border-neutral-300 px-6 py-14 text-center text-sm text-neutral-500 dark:border-neutral-700">No notifications yet. Save an opportunity or follow a category to get started.</li>}
      </ul>
      <p className="mt-6 text-center text-sm"><Link href="/preferences" className="font-medium text-accent hover:underline dark:text-neutral-400">Manage notification preferences →</Link></p>
    </div>
  );
}

import type { Opportunity } from "./types";

export type DeadlineStatus =
  | "upcoming" | "open" | "closing-soon" | "closing-3-days" | "closing-today" | "closed" | "rolling";

export function deadlineStatus(o: Opportunity, now = new Date()): DeadlineStatus {
  if (!o.applicationDeadline) return "rolling";
  const start = new Date(o.applicationStart).getTime();
  const deadline = new Date(o.applicationDeadline).getTime();
  const t = now.getTime();
  if (t < start) return "upcoming";
  if (t > deadline) return "closed";
  const days = (deadline - t) / 86400000;
  if (days < 1) return "closing-today";
  if (days <= 3) return "closing-3-days";
  if (days <= 7) return "closing-soon";
  return "open";
}

export const STATUS_META: Record<DeadlineStatus, { label: string; tone: string }> = {
  upcoming: { label: "Upcoming", tone: "bg-indigo-50 text-indigo-700 ring-indigo-600/20 dark:bg-indigo-500/10 dark:text-indigo-300" },
  open: { label: "Open", tone: "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300" },
  "closing-soon": { label: "Closing soon", tone: "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300" },
  "closing-3-days": { label: "Closing in 3 days", tone: "bg-amber-50 text-amber-800 ring-amber-600/30 dark:bg-amber-500/10 dark:text-amber-200" },
  "closing-today": { label: "Closing today", tone: "bg-red-50 text-red-700 ring-red-600/20 dark:bg-red-500/10 dark:text-red-300" },
  closed: { label: "Closed", tone: "bg-neutral-100 text-neutral-500 ring-neutral-500/20 dark:bg-neutral-800 dark:text-neutral-400" },
  rolling: { label: "Rolling", tone: "bg-sky-50 text-sky-700 ring-sky-600/20 dark:bg-sky-500/10 dark:text-sky-300" },
};

export function countdownLabel(o: Opportunity, now = new Date()): string {
  if (!o.applicationDeadline) return "No fixed deadline";
  const diff = new Date(o.applicationDeadline).getTime() - now.getTime();
  if (diff <= 0) return "Closed";
  const mins = Math.floor(diff / 60000);
  const days = Math.floor(mins / 1440);
  const hours = Math.floor((mins % 1440) / 60);
  if (days >= 1) return `${days}d ${hours}h left`;
  if (hours >= 1) return `${hours}h left`;
  return `${Math.max(1, mins % 60)}m left`;
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short", year: "numeric" }).format(new Date(iso));
}
export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
}
export function relativeDays(iso: string | null): number | null {
  if (!iso) return null;
  return Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000);
}

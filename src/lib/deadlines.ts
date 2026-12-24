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

/** Monochrome status tones (black/white/gray theme): urgency via weight & contrast, never color. */
export const STATUS_META: Record<DeadlineStatus, { label: string; tone: string }> = {
  upcoming: { label: "Upcoming", tone: "bg-neutral-100 text-neutral-600 ring-neutral-500/20 dark:bg-neutral-800 dark:text-neutral-300" },
  open: { label: "Open", tone: "bg-black text-white ring-black dark:bg-white dark:text-black" },
  "closing-soon": { label: "Closing soon", tone: "bg-neutral-200 text-neutral-800 ring-neutral-500/30 dark:bg-neutral-700 dark:text-white" },
  "closing-3-days": { label: "Closing in 3 days", tone: "bg-neutral-800 text-white ring-neutral-800 dark:bg-neutral-200 dark:text-black" },
  "closing-today": { label: "Closing today", tone: "bg-black text-white ring-black underline decoration-white/60 underline-offset-2 dark:bg-white dark:text-black" },
  closed: { label: "Closed", tone: "bg-neutral-100 text-neutral-400 ring-neutral-500/15 dark:bg-neutral-800 dark:text-neutral-500" },
  rolling: { label: "Rolling", tone: "bg-neutral-100 text-neutral-700 ring-neutral-500/25 dark:bg-neutral-800 dark:text-neutral-200" },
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

"use client";
import Link from "next/link";
import { ArrowUpRight, BadgeCheck, Bookmark } from "lucide-react";
import type { Opportunity } from "@/lib/types";
import { categoryBySlug } from "@/lib/categories";
import { countdownLabel, deadlineStatus, formatDate, STATUS_META, type DeadlineStatus } from "@/lib/deadlines";
import { cn, formatReward } from "@/lib/utils";
import { useStore } from "@/lib/store";

function initials(name: string) {
  return name.split(/[\s.&]+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "•";
}

const DOT: Record<DeadlineStatus, string> = {
  open: "bg-black dark:bg-white",
  "closing-today": "bg-black ring-2 ring-black/25 dark:bg-white dark:ring-white/30",
  "closing-3-days": "bg-neutral-700 dark:bg-neutral-200",
  "closing-soon": "bg-neutral-400 dark:bg-neutral-500",
  upcoming: "bg-transparent ring-1 ring-current",
  rolling: "bg-neutral-300 dark:bg-neutral-600",
  closed: "bg-neutral-200 dark:bg-neutral-700",
};

/**
 * Editorial opportunity row — Apple/Linear style: hairline dividers, plain
 * typography, no card boxes. Used everywhere listings appear.
 */
export function OpportunityCard({ o, dark = false }: { o: Opportunity; dark?: boolean }) {
  const { saved, toggleSaved } = useStore();
  const isSaved = saved.includes(o.slug);
  const status = deadlineStatus(o);
  const meta = STATUS_META[status];
  const reward = formatReward(o);
  const cat = categoryBySlug(o.category);

  return (
    <li className="group relative">
      <Link href={`/opportunities/${o.slug}`} className="absolute inset-0" aria-label={`View ${o.title}`} />
      <div className="relative z-10 flex items-center gap-4 py-5 sm:gap-5">
        <span className={cn("hidden h-11 w-11 shrink-0 place-items-center rounded-full text-sm font-semibold sm:grid",
          dark ? "bg-white/10 text-white" : "bg-neutral-100 text-neutral-700 dark:bg-white/10 dark:text-neutral-200")} aria-hidden>
          {initials(o.organisation)}
        </span>

        <div className="min-w-0 flex-1">
          <h3 className={cn("truncate text-[17px] font-medium leading-snug tracking-[-0.01em]", dark ? "text-white" : "text-ink dark:text-white")}>
            <Link href={`/opportunities/${o.slug}`} className="relative z-10 decoration-1 underline-offset-4 group-hover:underline">{o.title}</Link>
          </h3>
          <p className={cn("mt-1 truncate text-[13px]", dark ? "text-neutral-400" : "text-neutral-500 dark:text-neutral-400")}>
            {o.organisation}
            <span aria-hidden> · </span>{cat?.label}
            <span aria-hidden> · </span>{o.ecosystems.slice(0, 2).join(", ") || "Cross-chain"}
            <span aria-hidden> · </span>{o.locationLabel}
            {o.verificationStatus === "verified" && <BadgeCheck size={13} className={cn("mb-0.5 ml-1.5 inline", dark ? "text-white" : "text-ink dark:text-white")} aria-label="Verified source" />}
          </p>
          <p className={cn("mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px]", dark ? "text-neutral-400" : "text-neutral-500 dark:text-neutral-400")}>
            {reward && <span className={cn("font-semibold", dark ? "text-white" : "text-ink dark:text-white")}>{reward}</span>}
            <span>{o.applicationDeadline ? `${formatDate(o.applicationDeadline)} · ${countdownLabel(o)}` : "Rolling applications"}</span>
            <span className="hidden md:inline">{o.countries.includes("Worldwide") ? "Worldwide" : o.countries.join(", ")}</span>
            {o.beginnerFriendly && <span>Beginner friendly</span>}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <span className={cn("hidden items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] sm:flex",
            dark ? "text-neutral-300" : status === "closed" ? "text-neutral-400" : "text-neutral-600 dark:text-neutral-300")} aria-label={`Status: ${meta.label}`}>
            <span className={cn("h-2 w-2 shrink-0 rounded-full", DOT[status], dark && status === "open" && "bg-white")} aria-hidden />
            <span className="hidden leading-none lg:inline">{meta.label}</span>
          </span>
          <button
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleSaved(o.slug); }}
            aria-pressed={isSaved}
            aria-label={isSaved ? `Remove ${o.title} from saved` : `Save ${o.title}`}
            className={cn("relative z-20 grid h-9 w-9 shrink-0 place-items-center rounded-full transition",
              isSaved ? (dark ? "text-white" : "text-ink dark:text-white") : (dark ? "text-neutral-500 hover:text-white" : "text-neutral-300 hover:text-ink dark:text-neutral-600 dark:hover:text-white"))}
          >
            <Bookmark size={16} fill={isSaved ? "currentColor" : "none"} />
          </button>
          <span className={cn("hidden h-9 w-9 place-items-center sm:grid", dark ? "text-neutral-500 group-hover:text-white" : "text-neutral-300 group-hover:text-ink dark:text-neutral-600 dark:group-hover:text-white")} aria-hidden>
            <ArrowUpRight size={16} className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </div>
    </li>
  );
}

export function OpportunityGrid({ items, dark = false }: { items: Opportunity[]; dark?: boolean }) {
  if (!items.length) return null;
  return (
    <ul className={cn("divide-y", dark ? "divide-white/10 border-y border-white/10" : "divide-black/[0.08] border-y border-black/[0.08] dark:divide-white/10 dark:border-white/10")}>
      {items.map((o) => <OpportunityCard key={o.id} o={o} dark={dark} />)}
    </ul>
  );
}

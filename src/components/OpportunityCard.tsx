"use client";
import Link from "next/link";
import { BadgeCheck, Bookmark, Clock, Globe2, MapPin } from "lucide-react";
import type { Opportunity } from "@/lib/types";
import { categoryBySlug } from "@/lib/categories";
import { countdownLabel, deadlineStatus, formatDate, STATUS_META } from "@/lib/deadlines";
import { cn, formatReward } from "@/lib/utils";
import { useStore } from "@/lib/store";
import { Badge } from "./ui";

function initials(name: string) {
  return name.split(/[\s.&]+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "•";
}

export function OpportunityCard({ o }: { o: Opportunity }) {
  const { saved, toggleSaved, user } = useStore();
  const isSaved = saved.includes(o.slug);
  const status = deadlineStatus(o);
  const meta = STATUS_META[status];
  const reward = formatReward(o);
  const cat = categoryBySlug(o.category);

  return (
    <article className="group relative flex flex-col rounded-2xl border border-neutral-200 bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-neutral-700">
      <Link href={`/opportunities/${o.slug}`} className="absolute inset-0 rounded-2xl" aria-label={`View ${o.title}`} />
      <div className="relative z-10 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-neutral-100 text-sm font-bold text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200" aria-hidden>
            {initials(o.organisation)}
          </span>
          <div>
            <p className="text-sm font-semibold text-ink dark:text-white">{o.organisation}</p>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">{cat?.label ?? o.category}</p>
          </div>
        </div>
        <button
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleSaved(o.slug); }}
          aria-pressed={isSaved}
          aria-label={isSaved ? `Remove ${o.title} from saved` : `Save ${o.title}`}
          className={cn("relative z-20 grid h-9 w-9 shrink-0 place-items-center rounded-full transition", isSaved ? "bg-accent text-white" : "text-neutral-400 hover:bg-neutral-100 hover:text-ink dark:hover:bg-neutral-800 dark:hover:text-white")}
        >
          <Bookmark size={17} fill={isSaved ? "currentColor" : "none"} />
        </button>
      </div>

      <h3 className="relative z-10 mt-4 text-base font-semibold leading-snug text-ink group-hover:text-accent dark:text-white dark:group-hover:text-emerald-300">
        <Link href={`/opportunities/${o.slug}`} className="relative z-10">{o.title}</Link>
      </h3>
      <p className="relative z-10 mt-1.5 line-clamp-2 text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">{o.description}</p>

      <div className="relative z-10 mt-4 flex flex-wrap gap-1.5">
        <Badge className={meta.tone}>{meta.label}</Badge>
        {o.verificationStatus === "verified" && <Badge className="bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300"><BadgeCheck size={12} /> Verified</Badge>}
        {o.beginnerFriendly && <Badge className="bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300">Beginner friendly</Badge>}
        {o.ecosystems.slice(0, 2).map((e) => <Badge key={e} className="bg-neutral-100 text-neutral-600 ring-neutral-500/10 dark:bg-neutral-800 dark:text-neutral-300">{e}</Badge>)}
      </div>

      <dl className="relative z-10 mt-4 space-y-1.5 border-t border-neutral-100 pt-4 text-sm dark:border-neutral-800">
        <div className="flex items-center justify-between">
          <dt className="flex items-center gap-1.5 text-neutral-400"><MapPin size={14} /> Location</dt>
          <dd className="font-medium text-ink dark:text-white">{o.locationLabel}</dd>
        </div>
        {reward && (
          <div className="flex items-center justify-between">
            <dt className="text-neutral-400">Reward</dt>
            <dd className="font-semibold text-ink dark:text-white">{reward}</dd>
          </div>
        )}
        <div className="flex items-center justify-between">
          <dt className="flex items-center gap-1.5 text-neutral-400"><Clock size={14} /> Deadline</dt>
          <dd className="font-medium text-ink dark:text-white">
            {o.applicationDeadline ? <>{formatDate(o.applicationDeadline)} <span className={status === "closed" ? "text-neutral-400" : "text-accent dark:text-emerald-300"}>· {countdownLabel(o)}</span></> : "Rolling"}
          </dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="flex items-center gap-1.5 text-neutral-400"><Globe2 size={14} /> Eligibility</dt>
          <dd className="max-w-[55%] truncate font-medium text-ink dark:text-white">
            {o.countries.includes("Worldwide") ? "Worldwide" : o.countries.join(", ")}
          </dd>
        </div>
      </dl>
      <p className="relative z-10 mt-3 text-[11px] text-neutral-400">
        Source: {o.sourceName} · Verified {formatDate(o.lastVerifiedAt)}
        {!user && " · Sign in to save"}
      </p>
    </article>
  );
}

export function OpportunityGrid({ items }: { items: Opportunity[] }) {
  if (!items.length) return null;
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((o) => <OpportunityCard key={o.id} o={o} />)}
    </div>
  );
}

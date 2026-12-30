"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Bookmark, Check, ChevronRight, ExternalLink } from "lucide-react";
import { useStore } from "@/lib/store";
import { useOpportunities } from "@/lib/hooks";
import { Button } from "@/components/ui";
import { countdownLabel, deadlineStatus, formatDate } from "@/lib/deadlines";
import { categoryBySlug } from "@/lib/categories";
import { cn, formatReward } from "@/lib/utils";
import type { PipelineStage } from "@/lib/types";

const STAGES: Array<{ key: PipelineStage; label: string }> = [
  { key: "saved", label: "Saved" },
  { key: "applied", label: "Applied" },
  { key: "interview", label: "Interview" },
  { key: "offer", label: "Offer" },
];

export default function SavedPage() {
  const { saved, toggleSaved, tracker, setStage, setNote } = useStore();
  const { opportunities, loading } = useOpportunities();
  const [tab, setTab] = useState<PipelineStage | "all">("all");
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");

  const items = useMemo(() => opportunities.filter((o) => saved.includes(o.slug)), [opportunities, saved]);
  const stageOf = (slug: string): PipelineStage => tracker[slug]?.stage ?? "saved";
  const counts = useMemo(() => {
    const c: Record<PipelineStage, number> = { saved: 0, applied: 0, interview: 0, offer: 0 };
    items.forEach((o) => { c[stageOf(o.slug)]++; });
    return c;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, tracker]);

  const visible = tab === "all" ? items : items.filter((o) => stageOf(o.slug) === tab);
  const closingCount = items.filter((o) => ["closing-soon", "closing-3-days", "closing-today"].includes(deadlineStatus(o))).length;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-ink dark:text-white">Application Tracker</h1>
      <p className="mt-2 text-neutral-500 dark:text-neutral-400">
        {items.length} tracked{closingCount ? ` · ${closingCount} closing within 7 days` : ""}. Move each one from Saved → Applied → Interview → Offer. Everything stays on this device.
      </p>

      <div className="no-scrollbar mt-6 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Filter by stage">
        <button type="button" role="tab" aria-selected={tab === "all"} onClick={() => setTab("all")}
          className={cn("shrink-0 rounded-full border px-4 py-1.5 text-[13px] font-medium transition", tab === "all" ? "border-black bg-black text-white dark:border-white dark:bg-white dark:text-black" : "border-black/10 text-neutral-600 dark:border-white/15 dark:text-neutral-300")}>
          All · {items.length}
        </button>
        {STAGES.map((s) => (
          <button key={s.key} type="button" role="tab" aria-selected={tab === s.key} onClick={() => setTab(s.key)}
            className={cn("shrink-0 rounded-full border px-4 py-1.5 text-[13px] font-medium transition", tab === s.key ? "border-black bg-black text-white dark:border-white dark:bg-white dark:text-black" : "border-black/10 text-neutral-600 dark:border-white/15 dark:text-neutral-300")}>
            {s.label} · {counts[s.key]}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="py-16 text-center text-sm text-neutral-400" role="status">Loading your tracker…</p>
      ) : items.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-dashed border-neutral-300 px-6 py-16 text-center dark:border-neutral-700">
          <Bookmark size={32} className="mx-auto text-neutral-300" />
          <h2 className="mt-4 text-lg font-semibold text-ink dark:text-white">Nothing tracked yet</h2>
          <p className="mx-auto mt-1 max-w-sm text-sm text-neutral-500">Bookmark any opportunity — or swipe right in Radar — and it lands here ready to pipeline.</p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Link href="/discover"><Button>Browse opportunities</Button></Link>
            <Link href="/radar"><Button variant="secondary">Open Radar</Button></Link>
          </div>
        </div>
      ) : visible.length === 0 ? (
        <p className="py-14 text-center text-sm text-neutral-500">Nothing at this stage yet — move an item here when it happens.</p>
      ) : (
        <ul className="mt-6 divide-y divide-black/[0.08] border-y border-black/[0.08] dark:divide-white/10 dark:border-white/10">
          {visible.map((o) => {
            const entry = tracker[o.slug];
            const stage = entry?.stage ?? "saved";
            const reward = formatReward(o);
            const status = deadlineStatus(o);
            return (
              <li key={o.id} className="py-5">
                <div className="flex items-start gap-4">
                  <div className="min-w-0 flex-1">
                    <Link href={`/opportunities/${o.slug}`} className="text-[17px] font-medium tracking-[-0.01em] text-ink decoration-1 underline-offset-4 hover:underline dark:text-white">
                      {o.title}
                    </Link>
                    <p className="mt-1 text-[13px] text-neutral-500 dark:text-neutral-400">
                      {o.organisation} · {categoryBySlug(o.category)?.label} · {o.locationLabel}
                      {reward ? <> · <span className="font-semibold text-ink dark:text-white">{reward}</span></> : null}
                    </p>
                    <p className="mt-1 text-[13px] text-neutral-500 dark:text-neutral-400">
                      {o.applicationDeadline ? <>Closes {formatDate(o.applicationDeadline)} · {countdownLabel(o)}</> : "Rolling applications"}
                      {status === "closed" ? " · Closed" : ""}
                    </p>

                    {editing === o.slug ? (
                      <div className="mt-3 flex items-start gap-2">
                        <label className="sr-only" htmlFor={`note-${o.slug}`}>Private note for {o.title}</label>
                        <textarea
                          id={`note-${o.slug}`} value={draft} rows={2} autoFocus
                          onChange={(e) => setDraft(e.target.value)}
                          placeholder="Private note — referral name, portfolio link, follow-up date… (stored only on this device)"
                          className="w-full max-w-md rounded-2xl border border-black/10 bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-neutral-400 focus:border-black focus:outline-none dark:border-white/15 dark:bg-white/5 dark:text-white"
                        />
                        <Button onClick={() => { setNote(o.slug, draft.trim()); setEditing(null); }}>Save</Button>
                      </div>
                    ) : entry?.note ? (
                      <p className="mt-2 max-w-md text-[13px] italic text-neutral-500 dark:text-neutral-400">“{entry.note}”</p>
                    ) : null}
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5 pt-0.5">
                    <a href={o.applicationUrl} target="_blank" rel="noopener noreferrer" aria-label={`Open official page for ${o.title}`}
                      className="grid h-9 w-9 place-items-center rounded-full border border-black/10 text-neutral-500 transition hover:border-black hover:text-ink dark:border-white/15 dark:text-neutral-400 dark:hover:border-white dark:hover:text-white">
                      <ExternalLink size={15} />
                    </a>
                    <button type="button" aria-label={`Remove ${o.title} from tracker`} onClick={() => toggleSaved(o.slug)}
                      className="grid h-9 w-9 place-items-center rounded-full text-neutral-400 transition hover:bg-neutral-100 hover:text-ink dark:hover:bg-white/10 dark:hover:text-white">
                      <Bookmark size={16} fill="currentColor" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1" role="group" aria-label={`Stage for ${o.title}`}>
                    {STAGES.map((s, i) => {
                      const activeIdx = STAGES.findIndex((x) => x.key === stage);
                      const done = i < activeIdx;
                      const current = s.key === stage;
                      return (
                        <span key={s.key} className="flex items-center gap-1">
                          <button
                            type="button" onClick={() => setStage(o.slug, s.key)} aria-pressed={current}
                            aria-label={`Move ${o.title} to ${s.label}`}
                            className={cn(
                              "inline-flex h-8 items-center gap-1 rounded-full px-3 text-xs font-medium leading-none transition active:scale-95",
                              current ? "bg-black text-white dark:bg-white dark:text-black" : done ? "bg-neutral-200 text-neutral-700 dark:bg-white/15 dark:text-neutral-200" : "text-neutral-400 hover:text-ink dark:text-neutral-500 dark:hover:text-white"
                            )}>
                            {done && <Check size={12} strokeWidth={3} aria-hidden />}
                            {s.label}
                          </button>
                          {i < STAGES.length - 1 && <ChevronRight size={12} className="text-neutral-300 dark:text-neutral-600" aria-hidden />}
                        </span>
                      );
                    })}
                  </div>
                  <button type="button"
                    onClick={() => { setEditing(editing === o.slug ? null : o.slug); setDraft(entry?.note ?? ""); }}
                    className="ml-auto text-[13px] font-medium text-neutral-400 transition hover:text-ink dark:hover:text-white">
                    {editing === o.slug ? "Cancel note" : entry?.note ? "Edit note" : "+ Add note"}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

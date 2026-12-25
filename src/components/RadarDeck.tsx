"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useMotionValue, useTransform, type PanInfo } from "framer-motion";
import { ArrowUpRight, BadgeCheck, Bookmark, Check, Compass, RotateCcw, X } from "lucide-react";
import { useOpportunities } from "@/lib/hooks";
import { useStore } from "@/lib/store";
import { categoryBySlug } from "@/lib/categories";
import { countdownLabel, deadlineStatus, formatDate } from "@/lib/deadlines";
import { formatReward, cn } from "@/lib/utils";
import type { Opportunity } from "@/lib/types";
import { UiverseLoader } from "./ui-elements/UiverseLoader";

const SEEN_KEY = "dotspot.radar.seen";

function loadSeen(): string[] {
  try { return JSON.parse(localStorage.getItem(SEEN_KEY) || "[]") as string[]; } catch { return []; }
}

function SwipeCard({ o, match, onSwipe, reduced }: { o: Opportunity; match: number | null; onSwipe: (dir: 1 | -1) => void; reduced: boolean }) {
  const x = useMotionValue(0);
  const saveOpacity = useTransform(x, [50, 115], [0, 1]);
  const skipOpacity = useTransform(x, [-50, -115], [0, 1]);
  const rotate = useTransform(x, [-220, 220], [-9, 9]);
  const reward = formatReward(o);
  const cat = categoryBySlug(o.category);
  const status = deadlineStatus(o);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x > 110) onSwipe(1);
    else if (info.offset.x < -110) onSwipe(-1);
  };

  return (
    <motion.article
      className="absolute inset-0 cursor-grab touch-none select-none rounded-[28px] border border-black/[0.06] bg-white p-7 shadow-[0_32px_80px_-32px_rgba(0,0,0,0.35)] active:cursor-grabbing dark:border-white/10 dark:bg-neutral-900 sm:p-9"
      style={{ x, rotate }}
      drag={reduced ? false : "x"}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.72}
      onDragEnd={onDragEnd}
      exit={{ x: 480, opacity: 0, transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] } }}
      whileTap={{ scale: 0.99 }}
    >
      <motion.span style={{ opacity: saveOpacity }} className="pointer-events-none absolute right-6 top-6 z-10 -rotate-12 rounded-full border-2 border-current px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-ink dark:text-white" aria-hidden>
        Save
      </motion.span>
      <motion.span style={{ opacity: skipOpacity }} className="pointer-events-none absolute left-6 top-6 z-10 rotate-12 rounded-full border-2 border-current px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-neutral-500" aria-hidden>
        Skip
      </motion.span>

      <div className="flex h-full flex-col">
        <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-neutral-400">
          {cat?.label}
          {o.verificationStatus === "verified" && <BadgeCheck size={13} className="text-ink dark:text-white" aria-label="Verified source" />}
          {match !== null && <span className="ml-auto rounded-full bg-black px-2.5 py-1 text-[11px] font-semibold normal-case tracking-normal text-white dark:bg-white dark:text-black">{match}% match</span>}
        </p>

        <h3 className="mt-4 text-[26px] font-medium leading-[1.15] tracking-[-0.02em] text-ink dark:text-white sm:text-[32px]">
          <Link href={`/opportunities/${o.slug}`} className="decoration-1 underline-offset-4 hover:underline">{o.title}</Link>
        </h3>
        <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">{o.organisation} · {o.locationLabel} · {o.countries.includes("Worldwide") ? "Worldwide" : o.countries.join(", ")}</p>

        <p className="mt-5 line-clamp-3 text-[15px] leading-relaxed text-neutral-600 dark:text-neutral-300">{o.description}</p>

        <div className="mt-5 flex flex-wrap gap-1.5">
          {o.skills.slice(0, 5).map((s) => (
            <span key={s} className="rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-600 dark:bg-white/10 dark:text-neutral-300">{s}</span>
          ))}
          {o.ecosystems.slice(0, 3).map((s) => (
            <span key={s} className="rounded-full border border-black/10 px-2.5 py-1 text-xs font-medium text-neutral-500 dark:border-white/15 dark:text-neutral-400">{s}</span>
          ))}
        </div>

        <div className="mt-auto flex items-end justify-between gap-4 border-t border-black/[0.06] pt-5 dark:border-white/10">
          <div>
            {reward && <p className="text-lg font-semibold tracking-tight text-ink dark:text-white">{reward}</p>}
            <p className="mt-1 text-[13px] text-neutral-500 dark:text-neutral-400">
              {o.applicationDeadline ? <>Closes {formatDate(o.applicationDeadline)} · <span className="font-medium text-ink dark:text-white">{countdownLabel(o)}</span></> : "Rolling applications"}
              {status === "upcoming" ? " · Opens soon" : ""}
            </p>
          </div>
          <a href={o.applicationUrl} target="_blank" rel="noopener noreferrer" title="Apply on the official site"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-black px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-85 active:scale-95 dark:bg-white dark:text-black">
            Apply <ArrowUpRight size={15} />
          </a>
        </div>
      </div>
    </motion.article>
  );
}

export function RadarDeck() {
  const { opportunities, loading } = useOpportunities();
  const { saved, toggleSaved, prefs, user } = useStore();
  const [seen, setSeen] = useState<string[]>([]);
  const [exitDir, setExitDir] = useState(1);
  const [lastAction, setLastAction] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => { setSeen(loadSeen()); setHydrated(true); }, []);

  const mySkills = useMemo(() => {
    const fromProfile = user?.skills ?? [];
    return fromProfile.length ? fromProfile : prefs.skills;
  }, [user, prefs.skills]);

  const matchOf = (o: Opportunity): number | null => {
    if (!mySkills.length && !prefs.ecosystems.length) return null;
    const skillHits = mySkills.filter((s) => o.skills.includes(s)).length;
    const ecoHit = prefs.ecosystems.some((e) => o.ecosystems.includes(e)) ? 1 : 0;
    const skillScore = mySkills.length ? (skillHits / mySkills.length) * 70 : 0;
    const ecoScore = prefs.ecosystems.length ? ecoHit * 30 : 0;
    if (!mySkills.length && !prefs.ecosystems.length) return null;
    return Math.max(4, Math.round(skillScore + ecoScore));
  };

  const deck = useMemo(() => {
    const active = opportunities.filter((o) => deadlineStatus(o) !== "closed" && !seen.includes(o.slug));
    return active
      .map((o) => ({ o, m: matchOf(o) ?? 0 }))
      .sort((a, b) => b.m - a.m)
      .map((x) => x.o);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opportunities, seen, mySkills.join(","), prefs.ecosystems.join(",")]);

  const total = opportunities.filter((o) => deadlineStatus(o) !== "closed").length;
  const explored = Math.min(total, seen.length);

  const swipe = (dir: 1 | -1) => {
    const top = deck[0];
    if (!top) return;
    setExitDir(dir);
    if (dir === 1) {
      if (!saved.includes(top.slug)) toggleSaved(top.slug);
      setLastAction(`Saved “${top.title}”`);
    } else {
      setLastAction(`Skipped “${top.title}”`);
    }
    setSeen((prev) => {
      const next = [...prev, top.slug];
      try { localStorage.setItem(SEEN_KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  };

  const restart = () => {
    try { localStorage.removeItem(SEEN_KEY); } catch {}
    setSeen([]);
    setLastAction(null);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") swipe(1);
      else if (e.key === "ArrowLeft") swipe(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deck, saved]);

  if (!hydrated || (loading && deck.length === 0)) {
    return <div className="py-24"><UiverseLoader label="Warming up the radar" /></div>;
  }

  return (
    <div className="mx-auto w-full max-w-xl">
      {/* Progress */}
      <div className="mb-6">
        <div className="flex items-center justify-between text-[13px] text-neutral-500 dark:text-neutral-400" aria-hidden>
          <span><strong className="text-ink dark:text-white">{explored}</strong> of {total} explored</span>
          <span>{saved.length} saved</span>
        </div>
        <div className="mt-2 h-1 overflow-hidden rounded-full bg-neutral-200 dark:bg-white/10" role="progressbar" aria-valuenow={explored} aria-valuemax={total} aria-label="Radar progress">
          <motion.div className="h-full rounded-full bg-black dark:bg-white" animate={{ width: `${total ? (explored / total) * 100 : 0}%` }} transition={{ type: "spring", stiffness: 160, damping: 26 }} />
        </div>
      </div>

      <div className="relative aspect-[4/4.4] max-h-[500px] sm:aspect-[5/4.8]" aria-label="Opportunity deck">
        <AnimatePresence mode="popLayout" custom={exitDir}>
          {deck.slice(0, 3).map((o, i) => (
            <motion.div
              key={o.slug}
              className="absolute inset-0"
              initial={false}
              animate={{ scale: 1 - i * 0.045, y: i * 14, opacity: 1 - i * 0.25 }}
              exit={{ x: exitDir * 520, rotate: exitDir * 10, opacity: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              style={{ zIndex: 10 - i }}
            >
              {i === 0 ? (
                <SwipeCard o={o} match={matchOf(o)} onSwipe={swipe} reduced={false} />
              ) : (
                <div className="h-full rounded-[28px] border border-black/[0.06] bg-white dark:border-white/10 dark:bg-neutral-900" aria-hidden />
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {deck.length === 0 && (
          <div className="absolute inset-0 grid place-items-center rounded-[28px] border border-dashed border-black/10 px-8 text-center dark:border-white/15">
            <div>
              <Compass size={36} className="mx-auto text-neutral-300 dark:text-neutral-600" aria-hidden />
              <h3 className="mt-4 text-xl font-medium tracking-tight text-ink dark:text-white">Radar clear — you explored everything</h3>
              <p className="mx-auto mt-2 max-w-xs text-sm text-neutral-500 dark:text-neutral-400">
                {saved.length ? `${saved.length} saved ${saved.length === 1 ? "opportunity is" : "opportunities are"} waiting in your Saved list.` : "New listings land with every sync — check back soon."}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                <Link href="/saved" className="rounded-full bg-black px-5 py-2.5 text-sm font-semibold text-white dark:bg-white dark:text-black">View saved</Link>
                <button type="button" onClick={restart} className="inline-flex items-center gap-1.5 rounded-full border border-black/15 px-5 py-2.5 text-sm font-medium transition hover:border-black/40 dark:border-white/20 dark:hover:border-white/50">
                  <RotateCcw size={14} /> Restart deck
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {deck.length > 0 && (
        <>
          <div className="mt-7 flex items-center justify-center gap-3">
            <button type="button" onClick={() => swipe(-1)} aria-label="Skip this opportunity (Left arrow)"
              className="grid h-14 w-14 place-items-center rounded-full border border-black/10 text-neutral-500 transition hover:border-black hover:text-ink active:scale-90 dark:border-white/20 dark:text-neutral-400 dark:hover:border-white dark:hover:text-white">
              <X size={22} />
            </button>
            <button type="button" onClick={() => swipe(1)} aria-label="Save this opportunity (Right arrow)"
              className="grid h-16 w-16 place-items-center rounded-full bg-black text-white shadow-xl transition hover:opacity-85 active:scale-90 dark:bg-white dark:text-black">
              <Check size={26} strokeWidth={2.4} />
            </button>
            <Link href="/saved" aria-label="View saved opportunities"
              className="relative grid h-14 w-14 place-items-center rounded-full border border-black/10 text-neutral-500 transition hover:border-black hover:text-ink dark:border-white/20 dark:text-neutral-400 dark:hover:border-white dark:hover:text-white">
              <Bookmark size={20} />
              {saved.length > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-black px-1 text-[11px] font-bold text-white dark:bg-white dark:text-black">{saved.length}</span>}
            </Link>
          </div>
          <p className="mt-4 text-center text-xs text-neutral-400" aria-live="polite">
            {lastAction || "Drag, use the arrow keys, or tap a button — links open the official source"}
          </p>
        </>
      )}

      <p className="mt-8 text-center text-[13px] text-neutral-400">
        Ordered by your {mySkills.length ? "skills" : "preferences"} · <Link href="/preferences" className={cn("font-medium text-neutral-600 underline-offset-4 hover:underline dark:text-neutral-300")}>tune what Radar learns from</Link>
      </p>
    </div>
  );
}

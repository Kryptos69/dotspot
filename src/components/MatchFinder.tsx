"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { useOpportunities } from "@/lib/hooks";
import { deadlineStatus } from "@/lib/deadlines";
import { categoryBySlug } from "@/lib/categories";
import { cn } from "@/lib/utils";
import { LogoMark } from "./Logo";

const SKILL_OPTIONS = ["AI / ML", "Solidity", "Rust", "Smart contracts", "Frontend", "Backend", "Software Engineering", "Full-stack", "Data", "Data Engineering", "Design", "Security", "Research", "Content", "DevOps"];
const LEVELS = [
  { label: "Any level", value: "any" },
  { label: "Beginner", value: "beginner" },
  { label: "Intermediate", value: "intermediate" },
  { label: "Advanced", value: "advanced" },
] as const;

/**
 * Dotspot Match Finder — Dotspot's signature interactive.
 * Pick skills + level + remote, and instantly see real matches from the
 * live board with a match score. Selecting nothing shows the strongest
 * beginner-friendly starter picks so the section is never empty.
 */
export function MatchFinder() {
  const { opportunities } = useOpportunities();
  const [skills, setSkills] = useState<string[]>(["AI / ML", "Frontend"]);
  const [level, setLevel] = useState<string>("any");
  const [remoteOnly, setRemoteOnly] = useState(true);

  const toggleSkill = (s: string) => setSkills((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));

  const scored = useMemo(() => {
    const active = opportunities.filter((o) => deadlineStatus(o) !== "closed");
    const scoredAll = active.map((o) => {
      const hits = skills.filter((s) => o.skills.includes(s)).length;
      const score = skills.length ? Math.round((hits / skills.length) * 100) : 0;
      const levelOk = level === "any" || o.experienceLevel === level || o.experienceLevel === "any";
      const remoteOk = !remoteOnly || o.locationType === "remote";
      return { o, hits, score, eligible: hits > 0 && levelOk && remoteOk };
    });
    const eligible = scoredAll.filter((s) => s.eligible);
    if (skills.length === 0) {
      const starters = active.filter((o) => o.beginnerFriendly && (!remoteOnly || o.locationType === "remote")).slice(0, 3);
      return { count: starters.length, top: starters.map((o) => ({ o, score: 100 })), starterMode: true };
    }
    eligible.sort((a, b) => b.score - a.score || b.hits - a.hits);
    return { count: eligible.length, top: eligible.slice(0, 3), starterMode: false };
  }, [opportunities, skills, level, remoteOnly]);

  const params = new URLSearchParams();
  if (skills[0]) params.set("skill", skills[0]);
  if (level !== "any") params.set("experience", level);
  if (remoteOnly) params.set("locationType", "remote");
  const discoverHref = `/discover${params.toString() ? `?${params.toString()}` : ""}`;

  return (
    <section className="mx-auto max-w-6xl px-5 py-24 sm:px-6 sm:py-32" aria-label="Match finder">
      <div className="mx-auto max-w-2xl text-center">
        <span className="relative mx-auto grid h-16 w-16 place-items-center text-ink dark:text-white" aria-hidden>
          <span className="absolute inset-0 animate-ping rounded-full bg-black/[0.05] dark:bg-white/[0.07]" style={{ animationDuration: "2.6s" }} />
          <span className="absolute inset-2 animate-ping rounded-full bg-black/[0.04] dark:bg-white/[0.05]" style={{ animationDuration: "2.6s", animationDelay: "0.7s" }} />
          <LogoMark size={34} className="relative" />
        </span>
        <p className="mt-5 flex items-center justify-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.28em] text-neutral-400">
          <Sparkles size={13} /> Dotspot Match Finder
        </p>
        <h2 className="mt-3 text-[32px] font-medium leading-[1.12] tracking-[-0.025em] text-ink dark:text-white sm:text-[44px]">
          Tell us what you <em className="font-serif font-normal italic">build</em>.<br className="hidden sm:block" /> We’ll find your match.
        </h2>
        <p className="mx-auto mt-4 max-w-lg text-[15px] leading-relaxed text-neutral-500 dark:text-neutral-400">
          Pick a few skills — the board answers instantly, with a live match score from real, verified listings.
        </p>
      </div>

      <div className="mx-auto mt-12 max-w-3xl rounded-[28px] border border-black/[0.06] bg-white/70 p-6 shadow-[0_24px_60px_-30px_rgba(0,0,0,0.25)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] sm:p-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-neutral-400">Your skills</p>
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Skills">
          {SKILL_OPTIONS.map((s) => {
            const on = skills.includes(s);
            return (
              <button key={s} type="button" onClick={() => toggleSkill(s)} aria-pressed={on}
                className={cn("inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[13px] transition-all duration-200 active:scale-95",
                  on ? "border-black bg-black font-medium text-white dark:border-white dark:bg-white dark:text-black" : "border-black/10 text-neutral-600 hover:border-black/35 hover:text-ink dark:border-white/15 dark:text-neutral-300 dark:hover:border-white/40 dark:hover:text-white")}>
                {on && <Check size={13} strokeWidth={3} aria-hidden />}
                {s}
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <div className="flex rounded-full bg-neutral-100 p-1 dark:bg-white/10" role="group" aria-label="Experience level">
            {LEVELS.map((l) => (
              <button key={l.value} type="button" onClick={() => setLevel(l.value)} aria-pressed={level === l.value}
                className={cn("rounded-full px-3 py-1.5 text-[12.5px] transition-all duration-200",
                  level === l.value ? "bg-white font-semibold text-ink shadow-sm dark:bg-white dark:text-black" : "text-neutral-500 hover:text-ink dark:text-neutral-400 dark:hover:text-white")}>
                {l.label}
              </button>
            ))}
          </div>
          <button type="button" role="switch" aria-checked={remoteOnly} aria-label="Remote only" onClick={() => setRemoteOnly((v) => !v)}
            className={cn("relative h-[28px] w-[48px] rounded-full transition-colors duration-300", remoteOnly ? "bg-black dark:bg-white" : "bg-neutral-300 dark:bg-neutral-700")}>
            <motion.span className="absolute left-[3px] top-[3px] h-[22px] w-[22px] rounded-full bg-white shadow dark:bg-black"
              animate={{ x: remoteOnly ? 20 : 0 }} transition={{ type: "spring", stiffness: 550, damping: 34 }} />
          </button>
          <span className="text-[13px] text-neutral-500 dark:text-neutral-400">Remote only</span>
        </div>

        <div className="mt-8 border-t border-black/[0.06] pt-6 dark:border-white/10">
          <p className="text-sm text-neutral-500 dark:text-neutral-400" role="status">
            <motion.span key={scored.count} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="inline-block text-2xl font-light tracking-tight text-ink dark:text-white">
              {scored.count}
            </motion.span>{" "}
            {scored.starterMode ? "beginner-friendly starter picks" : scored.count === 1 ? "opportunity matches you" : "opportunities match you"}
            {skills.length > 0 && !scored.starterMode ? <> · tap a skill to change the mix</> : null}
          </p>

          <ul className="mt-4 divide-y divide-black/[0.06] dark:divide-white/10">
            {scored.top.map(({ o, score }) => (
              <li key={o.id}>
                <Link href={`/opportunities/${o.slug}`} className="group flex items-center gap-4 py-3.5">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-medium tracking-[-0.01em] text-ink group-hover:underline dark:text-white">{o.title}</span>
                    <span className="mt-0.5 block truncate text-[13px] text-neutral-500 dark:text-neutral-400">
                      {o.organisation} · {categoryBySlug(o.category)?.label} · {o.locationLabel}
                    </span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="block text-sm font-semibold text-ink dark:text-white">{scored.starterMode ? "Starter" : `${score}%`}</span>
                    <span className="block text-[11px] uppercase tracking-[0.12em] text-neutral-400">{scored.starterMode ? "pick" : "match"}</span>
                  </span>
                  <ArrowRight size={16} className="shrink-0 text-neutral-300 transition group-hover:translate-x-0.5 group-hover:text-ink dark:text-neutral-600 dark:group-hover:text-white" aria-hidden />
                </Link>
              </li>
            ))}
            {scored.top.length === 0 && (
              <li className="py-4 text-sm text-neutral-500">No matches with that exact mix yet — try removing a skill or widening the level.</li>
            )}
          </ul>

          <Link href={discoverHref} className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-black py-3.5 text-sm font-semibold text-white transition hover:opacity-85 active:scale-[0.99] dark:bg-white dark:text-black sm:w-auto sm:px-8">
            View all matches <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </section>
  );
}

import Link from "next/link";
import { ArrowRight, Check, Clock3, Flame, Lock, Play } from "lucide-react";
import { PATHS, ALL_LESSONS } from "@/lib/rust-quest/data";
import { Badge, ProgressBar, SectionLabel, Stat } from "@/components/rust-quest/ui";

const COMPLETED = new Set(["variables", "types", "control-flow", "functions", "ownership-basics", "borrowing"]);
const RECENT = ["lifetimes", "slices", "result"];

export default function DashboardPage() {
  const totalLessons = ALL_LESSONS.length;
  const doneCount = COMPLETED.size;
  const overall = Math.round((doneCount / totalLessons) * 100);
  const current = ALL_LESSONS.find((l) => l.id === "slices")!;
  const recentLessons = RECENT.map((id) => ALL_LESSONS.find((l) => l.id === id)!).filter(Boolean);

  return (
    <div className="mx-auto w-full max-w-[980px] px-6 pb-16 pt-16 md:px-10 md:pt-10">
      {/* Welcome */}
      <header className="border-b border-rq-border pb-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-rq-muted">Tuesday · Week 2</p>
        <h1 className="mt-2 text-[22px] font-medium leading-7 tracking-[-0.02em]">Good evening, Anu.</h1>
        <p className="mt-1 text-[13.5px] leading-5 text-rq-secondary">
          You&apos;re 2 lessons into <span className="text-rq-text">Ownership</span>. Pick up where you left off.
        </p>
      </header>

      {/* Continue learning */}
      <section className="mt-6 rounded-xl border border-rq-border bg-rq-surface" aria-label="Continue learning">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 px-5 py-4">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-rq-elevated ring-1 ring-rq-border">
            <Play size={14} className="ml-0.5 text-rq-accent" fill="currentColor" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[14px] font-medium leading-5">Slices &amp; string slices</p>
            <p className="text-[12.5px] leading-4 text-rq-secondary">
              Ownership · Lesson 3 of 4 · ~10 min · 70 XP
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-36">
              <div className="flex justify-between font-mono text-[10px] text-rq-muted">
                <span>Module</span>
                <span className="text-rq-secondary">{overall}% overall</span>
              </div>
              <ProgressBar value={overall} className="mt-1" />
            </div>
            <Link
              href="/rust-quest/app/lesson"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-rq-text px-3 text-[13px] font-medium text-rq-bg transition-colors hover:bg-white"
            >
              Continue <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* Overview */}
      <section className="mt-6 rounded-xl border border-rq-border bg-rq-surface" aria-label="Learning overview">
        <div className="grid grid-cols-2 divide-x divide-rq-border lg:grid-cols-4">
          <Stat label="Lessons completed" value={`${doneCount} / ${totalLessons}`} hint="+2 this week" />
          <Stat label="Challenges solved" value="7" hint="3 attemps on Move semantics" />
          <div className="border-t border-rq-border lg:border-t-0">
            <Stat label="Learning streak" value="6 days" hint="Best: 11 days" />
          </div>
          <div className="border-t border-rq-border lg:border-t-0">
            <Stat label="Skill mastery" value="38%" hint="Ownership · Intermediate" />
          </div>
        </div>
        <div className="flex items-center gap-2 border-t border-rq-border px-5 py-2.5">
          <Flame size={13} className="text-rq-warn" />
          <p className="text-[12px] text-rq-secondary">
            One lesson today keeps the streak alive. <span className="font-mono text-rq-muted">4h 12m</span> studied this week.
          </p>
        </div>
      </section>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_320px]">
        {/* Paths — TryHackMe-style guided paths, restructured for Rust */}
        <section aria-label="Learning paths">
          <div className="flex items-baseline justify-between">
            <h2 className="text-[15px] font-medium tracking-[-0.01em]">Your path</h2>
            <span className="font-mono text-[11px] text-rq-muted">4 modules · {totalLessons} lessons</span>
          </div>
          <div className="mt-4 divide-y divide-rq-border rounded-xl border border-rq-border bg-rq-surface">
            {PATHS.map((m) => {
              const done = m.lessons.filter((l) => COMPLETED.has(l.id)).length;
              const pct = Math.round((done / m.lessons.length) * 100);
              const active = m.id === "ownership";
              return (
                <div key={m.id} className="px-5 py-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-[13.5px] font-medium">{m.title}</h3>
                    <Badge tone={active ? "accent" : "neutral"}>{m.difficulty}</Badge>
                    {active && <Badge tone="ok">In progress</Badge>}
                    <span className="ml-auto font-mono text-[11px] text-rq-muted">
                      {done}/{m.lessons.length} · {pct}%
                    </span>
                  </div>
                  <p className="mt-1 text-[12.5px] leading-5 text-rq-secondary">{m.description}</p>
                  <ProgressBar value={pct} className="mt-3" />
                  <ul className="mt-3 space-y-1">
                    {m.lessons.map((l) => {
                      const isDone = COMPLETED.has(l.id);
                      return (
                        <li key={l.id}>
                          <Link
                            href="/rust-quest/app/lesson"
                            className="group flex items-center gap-2.5 rounded-md px-2 py-1.5 text-[13px] transition-colors hover:bg-rq-elevated"
                          >
                            {isDone ? (
                              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-rq-ok/15 text-rq-ok">
                                <Check size={10} strokeWidth={3} />
                              </span>
                            ) : (
                              <span className="flex h-4 w-4 items-center justify-center rounded-full border border-rq-border font-mono text-[9px] text-rq-muted">
                                {l.id === current.id ? "›" : ""}
                              </span>
                            )}
                            <span className={isDone ? "text-rq-muted line-through decoration-rq-border" : "text-rq-text"}>{l.title}</span>
                            <span className="ml-auto inline-flex items-center gap-2 font-mono text-[11px] text-rq-muted">
                              <span className="inline-flex items-center gap-1"><Clock3 size={11} />{l.minutes}m</span>
                              {l.xp} XP
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>

        {/* Recent + recommended */}
        <aside className="space-y-8">
          <section aria-label="Recently visited">
            <SectionLabel>Recently visited</SectionLabel>
            <ul className="mt-3 divide-y divide-rq-border rounded-xl border border-rq-border bg-rq-surface">
              {recentLessons.map((l) => (
                <li key={l.id}>
                  <Link href="/rust-quest/app/lesson" className="block px-4 py-3 transition-colors hover:bg-rq-elevated/60">
                    <p className="text-[13px] font-medium leading-5">{l.title}</p>
                    <p className="font-mono text-[11px] text-rq-muted">{l.module} · {l.minutes} min</p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section aria-label="Recommended next">
            <SectionLabel>Recommended next</SectionLabel>
            <ul className="mt-3 space-y-2">
              <li>
                <Link href="/rust-quest/app/challenges" className="block rounded-xl border border-rq-border bg-rq-surface px-4 py-3 transition-colors hover:border-rq-muted/40">
                  <p className="text-[13px] font-medium">Challenge — Borrow it, don&apos;t move it</p>
                  <p className="mt-0.5 text-[12px] text-rq-secondary">Medium · 150 XP · builds directly on slices</p>
                </Link>
              </li>
              <li>
                <Link href="/rust-quest/app/visualiser" className="block rounded-xl border border-rq-border bg-rq-surface px-4 py-3 transition-colors hover:border-rq-muted/40">
                  <p className="text-[13px] font-medium">Visualiser — anatomy of a move</p>
                  <p className="mt-0.5 text-[12px] text-rq-secondary">Stack, heap and the drop flag, step by step</p>
                </Link>
              </li>
              <li className="flex items-start gap-2.5 rounded-xl border border-dashed border-rq-border px-4 py-3 text-rq-muted">
                <Lock size={14} className="mt-0.5 shrink-0" />
                <p className="text-[12px] leading-5">
                  <span className="text-rq-secondary">Traits &amp; generics</span> unlocks after Ownership. Finish slices to continue.
                </p>
              </li>
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}

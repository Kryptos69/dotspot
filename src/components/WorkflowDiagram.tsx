"use client";
import { motion, useReducedMotion } from "framer-motion";
import { BadgeCheck, CalendarClock, RefreshCw, Search } from "lucide-react";

const STEPS = [
  { icon: RefreshCw, title: "Sources sync", body: "Official feeds and programme pages, on schedule. Failures keep the last good data — never fake success." },
  { icon: BadgeCheck, title: "Verified", body: "Checked against the original source, with a visible last-verified timestamp on every listing." },
  { icon: CalendarClock, title: "Deadlines, handled", body: "Computed in UTC on every sync: open, upcoming, closing soon, closed. Expired listings archive themselves." },
  { icon: Search, title: "You discover", body: "One calm search across jobs, grants, hackathons and bounties. Applications always happen on the official site." },
];

/** Minimal pipeline: big numerals, hairline progress that draws itself on scroll. No boxes. */
export function WorkflowDiagram() {
  const reduce = useReducedMotion();
  return (
    <div className="relative mx-auto max-w-5xl">
      <div className="absolute left-[12%] right-[12%] top-5 hidden h-px bg-black/[0.08] dark:bg-white/10 md:block" aria-hidden />
      <motion.div
        className="absolute left-[12%] right-[12%] top-5 hidden h-px origin-left bg-black dark:bg-white md:block"
        initial={reduce ? false : { scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
        aria-hidden
      />
      <ol className="grid gap-10 sm:grid-cols-2 md:grid-cols-4 md:gap-6">
        {STEPS.map((s, i) => (
          <motion.li
            key={s.title}
            className="relative md:px-2"
            initial={reduce ? false : { opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.65, delay: 0.15 + i * 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="relative z-10 grid h-10 w-10 place-items-center rounded-full bg-white text-ink ring-1 ring-black/10 dark:bg-neutral-950 dark:text-white dark:ring-white/15">
              <s.icon size={17} strokeWidth={1.8} />
            </span>
            <p className="mt-5 text-[40px] font-light leading-none tracking-tight text-neutral-200 dark:text-neutral-700" aria-hidden>0{i + 1}</p>
            <h3 className="mt-2 text-[17px] font-medium tracking-[-0.01em] text-ink dark:text-white">{s.title}</h3>
            <p className="mt-1.5 max-w-[260px] text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">{s.body}</p>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}

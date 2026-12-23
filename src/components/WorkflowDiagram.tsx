"use client";
import { motion, useReducedMotion } from "framer-motion";
import { BadgeCheck, CalendarClock, RefreshCw, Search, Sparkles } from "lucide-react";

const STEPS = [
  { icon: RefreshCw, title: "Sources sync", body: "Official feeds & programme pages, on schedule. Failures keep last-good data." },
  { icon: BadgeCheck, title: "Verified", body: "Checked against the original source, with timestamps you can see." },
  { icon: CalendarClock, title: "Deadlines", body: "Computed in UTC every sync — open, closing soon, or closed. Always current." },
  { icon: Search, title: "You discover", body: "One search across jobs, grants, hackathons and bounties. Apply on the official site." },
];

/** Animated pipeline diagram (Framer-workflows inspired): connector draws itself, nodes pop in sequence. */
export function WorkflowDiagram() {
  const reduce = useReducedMotion();
  return (
    <div className="relative mx-auto max-w-5xl">
      {/* connector line (desktop) */}
      <div className="absolute left-[12%] right-[12%] top-7 hidden h-px bg-neutral-200 dark:bg-neutral-800 md:block" aria-hidden />
      <motion.div
        className="absolute left-[12%] right-[12%] top-7 hidden h-px origin-left bg-gradient-to-r from-mint to-teal-400 md:block"
        initial={reduce ? false : { scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
        aria-hidden
      />
      <ol className="grid gap-8 sm:grid-cols-2 md:grid-cols-4 md:gap-4">
        {STEPS.map((s, i) => (
          <motion.li
            key={s.title}
            className="relative text-center md:px-3"
            initial={reduce ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6, delay: 0.15 + i * 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="relative z-10 mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-neutral-200 bg-white text-ink shadow-card dark:border-neutral-800 dark:bg-neutral-900 dark:text-white">
              <s.icon size={22} className="text-accent dark:text-mint" />
              <span className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-ink text-[10px] font-bold text-white dark:bg-mint dark:text-black">{i + 1}</span>
            </span>
            <h3 className="mt-4 font-semibold text-ink dark:text-white">{s.title}</h3>
            <p className="mx-auto mt-1.5 max-w-[240px] text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">{s.body}</p>
          </motion.li>
        ))}
      </ol>
      <motion.p
        className="mt-8 flex items-center justify-center gap-1.5 text-center text-sm font-medium text-neutral-400"
        initial={reduce ? false : { opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 1.3 }}
      >
        <Sparkles size={15} className="text-accent dark:text-mint" /> No wallet details. No noise. Just verified opportunities.
      </motion.p>
    </div>
  );
}

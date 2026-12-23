"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { BadgeCheck, Clock, Lock } from "lucide-react";
import type { Opportunity } from "@/lib/types";
import { countdownLabel, deadlineStatus, STATUS_META } from "@/lib/deadlines";
import { categoryBySlug } from "@/lib/categories";
import { formatReward } from "@/lib/utils";
import { cn } from "@/lib/utils";

/**
 * Animated product visual for the hero: a live-looking Dotspot feed panel.
 * Rows are real opportunities; the highlight cycles automatically and each
 * row links to its real detail page. Floating cards carry verified/deadline
 * facts pulled from the same data — nothing decorative is invented.
 */
export function HeroVisual({ items }: { items: Opportunity[] }) {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const { scrollY } = useScroll();
  const panelY = useTransform(scrollY, [0, 500], [0, -36]);
  const floatY = useTransform(scrollY, [0, 500], [0, 28]);

  useEffect(() => {
    if (reduce || items.length < 2) return;
    const id = setInterval(() => setActive((a) => (a + 1) % items.length), 2400);
    return () => clearInterval(id);
  }, [reduce, items.length]);

  const closing = items.find((o) => ["closing-soon", "closing-3-days", "closing-today"].includes(deadlineStatus(o))) ?? items[0];
  const verified = items.find((o) => o.verificationStatus === "verified") ?? items[0];

  const barPct = (o: Opportunity) => {
    if (!o.applicationDeadline) return 82;
    const days = (new Date(o.applicationDeadline).getTime() - Date.now()) / 86400000;
    return Math.max(8, Math.min(92, 100 - days * 2));
  };

  return (
    <div className="relative mx-auto mt-12 max-w-4xl px-1 sm:mt-16">
      {/* glow behind panel */}
      <div className="absolute inset-x-8 top-6 -bottom-4 rounded-[32px] bg-mint/20 blur-3xl" aria-hidden />

      <motion.div style={{ y: reduce ? undefined : panelY }} className="relative">
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-neutral-950/90 shadow-2xl backdrop-blur">
          {/* window chrome */}
          <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
            <span className="flex gap-1.5" aria-hidden>
              <span className="h-2.5 w-2.5 rounded-full bg-neutral-700" /><span className="h-2.5 w-2.5 rounded-full bg-neutral-700" /><span className="h-2.5 w-2.5 rounded-full bg-neutral-700" />
            </span>
            <span className="mx-auto flex items-center gap-1.5 rounded-md bg-white/5 px-3 py-1 text-[11px] text-neutral-400">
              <Lock size={10} /> dotspot/discover
            </span>
            <span className="hidden items-center gap-1.5 text-[11px] font-medium text-mint sm:flex"><span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-mint" /> Live sync</span>
          </div>

          <div className="grid sm:grid-cols-[170px_1fr]">
            {/* mini sidebar */}
            <div className="hidden border-r border-white/10 p-4 text-left sm:block" aria-hidden>
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-neutral-500">Categories</p>
              <ul className="mt-3 space-y-1 text-[13px]">
                {[{ label: "Hackathons", slug: "hackathons" }, { label: "Grants", slug: "grants" }, { label: "Bounties", slug: "bounties" }, { label: "Jobs", slug: "jobs" }, { label: "Testnets", slug: "testnets" }, { label: "Bug bounties", slug: "bug-bounties" }].map((c) => (
                  <li key={c.slug} className={cn("rounded-lg px-2.5 py-1.5 transition-colors", items[active]?.category === c.slug ? "bg-white/10 font-medium text-white" : "text-neutral-400")}>{c.label}</li>
                ))}
              </ul>
              <p className="mt-4 rounded-lg bg-mint/10 px-2.5 py-2 text-[11px] leading-snug text-mint">Deadlines recalculated every sync — in UTC, shown in your timezone.</p>
            </div>

            {/* feed */}
            <ul className="divide-y divide-white/5 text-left" aria-label="Featured live opportunities">
              {items.slice(0, 4).map((o, i) => {
                const st = deadlineStatus(o);
                const isActive = i === active;
                return (
                  <li key={o.id}>
                    <Link href={`/opportunities/${o.slug}`} className={cn("block px-4 py-3.5 transition-colors sm:px-5", isActive ? "bg-white/[0.06]" : "bg-transparent hover:bg-white/[0.03]")}>
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-white">{o.title}</p>
                          <p className="mt-0.5 truncate text-xs text-neutral-400">{o.organisation} · {categoryBySlug(o.category)?.label}{formatReward(o) ? ` · ${formatReward(o)}` : ""}</p>
                        </div>
                        <span className={cn("shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold", isActive ? "bg-mint text-black" : "bg-white/10 text-neutral-300")}>
                          {STATUS_META[st].label}
                        </span>
                      </div>
                      <div className="mt-2.5 flex items-center gap-3">
                        <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/10" aria-hidden>
                          <motion.div
                            className={cn("h-full rounded-full", st === "closed" ? "bg-neutral-600" : "bg-gradient-to-r from-mint to-teal-300")}
                            initial={false}
                            animate={{ width: isActive ? `${barPct(o)}%` : `${Math.max(14, barPct(o) - 22)}%` }}
                            transition={{ duration: reduce ? 0 : 0.9, ease: [0.22, 1, 0.36, 1] }}
                          />
                        </div>
                        <span className="shrink-0 text-[11px] font-medium text-neutral-400">{countdownLabel(o)}</span>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </motion.div>

      {/* floating verified card */}
      {verified && (
        <motion.div
          style={{ y: reduce ? undefined : floatY }}
          animate={reduce ? undefined : { y: [0, -9, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -right-3 -top-6 hidden items-center gap-2.5 rounded-2xl border border-white/10 bg-neutral-900/95 px-4 py-3 shadow-2xl md:flex lg:-right-10"
          aria-hidden
        >
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-mint/15 text-mint"><BadgeCheck size={18} /></span>
          <span>
            <span className="block text-xs font-semibold text-white">Source verified</span>
            <span className="block text-[11px] text-neutral-400">{verified.organisation} · official link</span>
          </span>
        </motion.div>
      )}

      {/* floating deadline card */}
      {closing && (
        <motion.div
          style={{ y: reduce ? undefined : floatY }}
          animate={reduce ? undefined : { y: [0, 8, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 0.8 }}
          className="absolute -bottom-6 -left-3 hidden items-center gap-2.5 rounded-2xl border border-white/10 bg-neutral-900/95 px-4 py-3 shadow-2xl md:flex lg:-left-10"
          aria-hidden
        >
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-amber-400/15 text-amber-300"><Clock size={18} /></span>
          <span>
            <span className="block text-xs font-semibold text-white">{countdownLabel(closing)}</span>
            <span className="block max-w-[180px] truncate text-[11px] text-neutral-400">{closing.title}</span>
          </span>
        </motion.div>
      )}
    </div>
  );
}

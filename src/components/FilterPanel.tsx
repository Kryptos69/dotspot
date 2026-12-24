"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, RotateCcw } from "lucide-react";
import { useState, type ReactNode } from "react";
import { CATEGORIES } from "@/lib/categories";
import { EMPTY_FILTERS, type FilterState } from "@/lib/search";
import { ECOSYSTEMS, SKILLS, cn } from "@/lib/utils";
import { Select } from "./ui";

const COUNTRIES = ["Worldwide", "India", "United States", "United Kingdom", "Nigeria", "Kenya", "Germany", "Singapore", "Brazil", "Indonesia"];

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <span className="text-[13px] text-neutral-600 dark:text-neutral-300">{label}</span>
      <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}
        className={cn("relative h-[28px] w-[48px] shrink-0 rounded-full transition-colors duration-300", checked ? "bg-black dark:bg-white" : "bg-neutral-300 dark:bg-neutral-700")}>
        <motion.span
          className="absolute left-[3px] top-[3px] h-[22px] w-[22px] rounded-full bg-white shadow dark:bg-black"
          animate={{ x: checked ? 20 : 0 }}
          transition={{ type: "spring", stiffness: 550, damping: 34 }}
        />
      </button>
    </div>
  );
}

function Section({ title, activeCount = 0, defaultOpen = true, children }: { title: string; activeCount?: number; defaultOpen?: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-black/[0.06] py-1 dark:border-white/[0.08]">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex w-full items-center justify-between py-2.5 text-left">
        <span className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-400">
          {title}
          {activeCount > 0 && <span className="rounded-full bg-black px-1.5 py-px text-[10px] font-semibold normal-case tracking-normal text-white dark:bg-white dark:text-black">{activeCount}</span>}
        </span>
        <ChevronDown size={15} className={cn("text-neutral-400 transition-transform duration-300", open && "rotate-180")} aria-hidden />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="pb-4 pt-1">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Segmented({ options, value, onChange, ariaLabel }: { options: Array<{ label: string; value: string }>; value: string; onChange: (v: string) => void; ariaLabel: string }) {
  return (
    <div className="flex rounded-full bg-neutral-100 p-1 dark:bg-white/10" role="group" aria-label={ariaLabel}>
      {options.map((o) => (
        <button key={o.value} type="button" onClick={() => onChange(o.value)} aria-pressed={value === o.value}
          className={cn("flex-1 rounded-full px-2 py-1.5 text-[12.5px] transition-all duration-200",
            value === o.value ? "bg-white font-semibold text-ink shadow-sm dark:bg-white dark:text-black" : "text-neutral-500 hover:text-ink dark:text-neutral-400 dark:hover:text-white")}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

function ChipRow({ options, value, onChange }: { options: Array<{ label: string; value: string }>; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5" role="group">
      {options.map((o) => {
        const active = value === o.value;
        return (
          <button key={o.value} type="button" onClick={() => onChange(o.value)} aria-pressed={active}
            className={cn("inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-[12.5px] transition-all duration-200 active:scale-95",
              active ? "border-black bg-black font-medium text-white dark:border-white dark:bg-white dark:text-black" : "border-black/10 text-neutral-600 hover:border-black/30 hover:text-ink dark:border-white/15 dark:text-neutral-300 dark:hover:border-white/40 dark:hover:text-white")}>
            {active && <Check size={12} strokeWidth={3} aria-hidden />}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

const selectCls = "rounded-full border-transparent bg-neutral-100 py-2 text-[13px] dark:border-transparent dark:bg-white/10";

export function FilterPanel({ filters, onChange, lockCategory = false }: { filters: FilterState; onChange: (f: FilterState) => void; lockCategory?: boolean }) {
  const set = (patch: Partial<FilterState>) => onChange({ ...filters, ...patch });
  const isActive = (k: keyof FilterState) => filters[k] !== EMPTY_FILTERS[k] && filters[k] !== false;
  const countOf = (keys: (keyof FilterState)[]) => keys.filter(isActive).length;
  const clear = () => onChange({ ...EMPTY_FILTERS, category: lockCategory ? filters.category : "all", q: filters.q });

  return (
    <div>
      <div className="flex items-center justify-between pb-2">
        <p className="text-[13px] font-semibold text-ink dark:text-white">Filters</p>
        <button type="button" onClick={clear} className="flex items-center gap-1 text-xs font-medium text-neutral-400 transition hover:text-ink dark:hover:text-white">
          <RotateCcw size={12} /> Clear all
        </button>
      </div>

      {!lockCategory && (
        <Section title="Category" activeCount={countOf(["category"])}>
          <ChipRow value={filters.category} onChange={(v) => set({ category: v })}
            options={[{ label: "All", value: "all" }, ...CATEGORIES.map((c) => ({ label: c.label, value: c.slug }))]} />
        </Section>
      )}

      <Section title="Status & deadline" activeCount={countOf(["status", "closingWithinDays", "onlyUpcoming"])}>
        <ChipRow value={filters.status} onChange={(v) => set({ status: v, onlyUpcoming: false })}
          options={[
            { label: "Any status", value: "all" }, { label: "Open now", value: "open-now" }, { label: "Upcoming", value: "upcoming" },
            { label: "Closing soon", value: "closing-soon" }, { label: "Closing today", value: "closing-today" }, { label: "Closed", value: "closed" },
          ]} />
        <div className="mt-3">
          <ChipRow value={filters.closingWithinDays ? String(filters.closingWithinDays) : "all"} onChange={(v) => set({ closingWithinDays: v === "all" ? null : Number(v) })}
            options={[{ label: "Any deadline", value: "all" }, { label: "In 3 days", value: "3" }, { label: "This week", value: "7" }]} />
        </div>
        <Toggle label="Upcoming only" checked={filters.onlyUpcoming} onChange={(v) => set({ onlyUpcoming: v })} />
      </Section>

      <Section title="Location & eligibility" activeCount={countOf(["locationType", "country", "remoteWorldwide"])}>
        <Segmented ariaLabel="Location type" value={filters.locationType} onChange={(v) => set({ locationType: v })}
          options={[{ label: "Any", value: "all" }, { label: "Remote", value: "remote" }, { label: "On-site", value: "onsite" }, { label: "Hybrid", value: "hybrid" }]} />
        <div className="mt-3">
          <Select aria-label="Country eligibility" className={selectCls} value={filters.country} onChange={(e) => set({ country: e.target.value })}>
            <option value="all">Any country</option>
            {COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </Select>
        </div>
        <Toggle label="Remote worldwide" checked={filters.remoteWorldwide} onChange={(v) => set({ remoteWorldwide: v })} />
      </Section>

      <Section title="Experience & skills" activeCount={countOf(["experience", "ecosystem", "skill"])} defaultOpen={false}>
        <ChipRow value={filters.experience} onChange={(v) => set({ experience: v })}
          options={[{ label: "Any level", value: "all" }, { label: "Beginner", value: "beginner" }, { label: "Intermediate", value: "intermediate" }, { label: "Advanced", value: "advanced" }]} />
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Select aria-label="Blockchain ecosystem" className={selectCls} value={filters.ecosystem} onChange={(e) => set({ ecosystem: e.target.value })}>
            <option value="all">Any chain</option>
            {ECOSYSTEMS.map((e) => <option key={e} value={e}>{e}</option>)}
          </Select>
          <Select aria-label="Skill" className={selectCls} value={filters.skill} onChange={(e) => set({ skill: e.target.value })}>
            <option value="all">Any skill</option>
            {SKILLS.map((s) => <option key={s} value={s}>{s}</option>)}
          </Select>
        </div>
      </Section>

      <Section title="Reward & more" activeCount={countOf(["minReward", "beginnerOnly", "paidOnly", "onlyNew"])} defaultOpen={false}>
        <Select aria-label="Minimum reward" className={selectCls} value={filters.minReward ?? ""} onChange={(e) => set({ minReward: e.target.value ? Number(e.target.value) : null })}>
          <option value="">Any reward</option><option value="1000">Reward ≥ $1,000</option><option value="10000">Reward ≥ $10,000</option><option value="50000">Reward ≥ $50,000</option><option value="100000">Reward ≥ $100,000</option>
        </Select>
        <div className="mt-2 divide-y divide-black/[0.06] dark:divide-white/[0.08]">
          <Toggle label="Beginner friendly" checked={filters.beginnerOnly} onChange={(v) => set({ beginnerOnly: v })} />
          <Toggle label="Paid opportunities" checked={filters.paidOnly} onChange={(v) => set({ paidOnly: v })} />
          <Toggle label="Newly added · 14 days" checked={filters.onlyNew} onChange={(v) => set({ onlyNew: v })} />
        </div>
      </Section>
    </div>
  );
}

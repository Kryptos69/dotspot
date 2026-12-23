"use client";
import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { CATEGORIES } from "@/lib/categories";
import { EMPTY_FILTERS, type FilterState } from "@/lib/search";
import { ECOSYSTEMS, SKILLS, cn } from "@/lib/utils";
import { Select } from "./ui";

const COUNTRIES = ["Worldwide", "India", "United States", "United Kingdom", "Nigeria", "Kenya", "Germany", "Singapore", "Brazil", "Indonesia"];

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 py-1.5 text-sm text-neutral-700 dark:text-neutral-200">
      {label}
      <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}
        className={cn("relative h-6 w-11 shrink-0 rounded-full transition", checked ? "bg-accent" : "bg-neutral-300 dark:bg-neutral-700")}>
        <span className={cn("absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all", checked ? "left-[22px]" : "left-0.5")} />
      </button>
    </label>
  );
}

export function FilterPanel({ filters, onChange, lockCategory = false }: { filters: FilterState; onChange: (f: FilterState) => void; lockCategory?: boolean }) {
  const [open, setOpen] = useState(false);
  const set = (patch: Partial<FilterState>) => onChange({ ...filters, ...patch });
  const activeCount = Object.entries(filters).filter(([k, v]) => v !== EMPTY_FILTERS[k as keyof FilterState] && v !== false && v !== "" && v != null).length;

  const body = (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-2 text-sm font-semibold text-ink dark:text-white"><SlidersHorizontal size={15} /> Filters {activeCount > 0 && <span className="rounded-full bg-accent px-2 py-0.5 text-xs text-white">{activeCount}</span>}</p>
        <button onClick={() => onChange({ ...EMPTY_FILTERS, category: lockCategory ? filters.category : "all", q: filters.q })} className="flex items-center gap-1 text-xs font-medium text-neutral-500 hover:text-accent">
          <RotateCcw size={12} /> Clear all
        </button>
      </div>

      {!lockCategory && (
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-neutral-400" htmlFor="f-category">Category</label>
          <Select id="f-category" value={filters.category} onChange={(e) => set({ category: e.target.value })}>
            <option value="all">All categories</option>
            {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.label}</option>)}
          </Select>
        </div>
      )}
      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-neutral-400" htmlFor="f-ecosystem">Blockchain ecosystem</label>
        <Select id="f-ecosystem" value={filters.ecosystem} onChange={(e) => set({ ecosystem: e.target.value })}>
          <option value="all">Any ecosystem</option>
          {ECOSYSTEMS.map((e) => <option key={e} value={e}>{e}</option>)}
        </Select>
      </div>
      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-neutral-400" htmlFor="f-country">Country eligibility</label>
        <Select id="f-country" value={filters.country} onChange={(e) => set({ country: e.target.value })}>
          <option value="all">Any country</option>
          {COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </Select>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-neutral-400" htmlFor="f-loc">Location</label>
          <Select id="f-loc" value={filters.locationType} onChange={(e) => set({ locationType: e.target.value })}>
            <option value="all">Any</option><option value="remote">Remote</option><option value="onsite">On-site</option><option value="hybrid">Hybrid</option>
          </Select>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-neutral-400" htmlFor="f-exp">Experience</label>
          <Select id="f-exp" value={filters.experience} onChange={(e) => set({ experience: e.target.value })}>
            <option value="all">Any level</option><option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option>
          </Select>
        </div>
      </div>
      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-neutral-400" htmlFor="f-status">Application status</label>
        <Select id="f-status" value={filters.status} onChange={(e) => set({ status: e.target.value })}>
          <option value="all">Any status</option><option value="open-now">Open now</option><option value="upcoming">Upcoming</option>
          <option value="closing-soon">Closing soon (≤7 days)</option><option value="closing-3-days">Closing in 3 days</option><option value="closing-today">Closing today</option><option value="closed">Closed</option>
        </Select>
      </div>
      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-neutral-400" htmlFor="f-skill">Skill</label>
        <Select id="f-skill" value={filters.skill} onChange={(e) => set({ skill: e.target.value })}>
          <option value="all">Any skill</option>
          {SKILLS.map((s) => <option key={s} value={s}>{s}</option>)}
        </Select>
      </div>
      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-neutral-400" htmlFor="f-reward">Minimum reward (USD)</label>
        <Select id="f-reward" value={filters.minReward ?? ""} onChange={(e) => set({ minReward: e.target.value ? Number(e.target.value) : null })}>
          <option value="">Any reward</option><option value="1000">≥ $1,000</option><option value="10000">≥ $10,000</option><option value="50000">≥ $50,000</option><option value="100000">≥ $100,000</option>
        </Select>
      </div>
      <div className="border-t border-neutral-100 pt-3 dark:border-neutral-800">
        <Toggle label="Beginner friendly" checked={filters.beginnerOnly} onChange={(v) => set({ beginnerOnly: v })} />
        <Toggle label="Paid opportunities" checked={filters.paidOnly} onChange={(v) => set({ paidOnly: v })} />
        <Toggle label="Remote worldwide" checked={filters.remoteWorldwide} onChange={(v) => set({ remoteWorldwide: v })} />
        <Toggle label="Newly added (14 days)" checked={filters.onlyNew} onChange={(v) => set({ onlyNew: v })} />
        <Toggle label="Upcoming only" checked={filters.onlyUpcoming} onChange={(v) => set({ onlyUpcoming: v })} />
      </div>
      <div>
        <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-neutral-400">Deadline</p>
        <div className="flex flex-wrap gap-2">
          {[{ label: "Closing in 3 days", v: 3 }, { label: "Closing this week", v: 7 }].map((opt) => (
            <button key={opt.v} onClick={() => set({ closingWithinDays: filters.closingWithinDays === opt.v ? null : opt.v })}
              aria-pressed={filters.closingWithinDays === opt.v}
              className={cn("rounded-full border px-3 py-1.5 text-xs font-medium transition", filters.closingWithinDays === opt.v ? "border-accent bg-accent text-white" : "border-neutral-300 text-neutral-600 hover:border-accent dark:border-neutral-700 dark:text-neutral-300")}>
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <>
      <div className="hidden lg:block">
        <div className="sticky top-24 rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900">{body}</div>
      </div>
      <div className="lg:hidden">
        <button onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex w-full items-center justify-center gap-2 rounded-full border border-neutral-300 bg-white py-2.5 text-sm font-medium dark:border-neutral-700 dark:bg-neutral-900">
          <SlidersHorizontal size={15} /> Filters {activeCount > 0 && `(${activeCount} active)`}
        </button>
        {open && <div className="mt-3 rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900">{body}</div>}
      </div>
    </>
  );
}

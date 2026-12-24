"use client";
import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { CATEGORIES } from "@/lib/categories";
import { EMPTY_FILTERS, type FilterState } from "@/lib/search";
import { ECOSYSTEMS, SKILLS, cn } from "@/lib/utils";
import { Select } from "./ui";

const COUNTRIES = ["Worldwide", "India", "United States", "United Kingdom", "Nigeria", "Kenya", "Germany", "Singapore", "Brazil", "Indonesia"];

/* NOTE: this row is a <div>, not a <label> — wrapping a switch button in a label
   double-fires the click (label activation + button handler) and appears broken. */
function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <span className="text-[13px] text-neutral-600 dark:text-neutral-300">{label}</span>
      <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}
        className={cn("relative h-[26px] w-[46px] shrink-0 rounded-full transition-colors duration-300", checked ? "bg-black dark:bg-white" : "bg-neutral-300 dark:bg-neutral-700")}>
        <span className={cn("absolute top-[3px] h-5 w-5 rounded-full bg-white shadow transition-all duration-300", checked ? "left-[23px] dark:bg-black" : "left-[3px]")} />
      </button>
    </div>
  );
}

function SectionLabel({ children }: { children: string }) {
  return <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-400">{children}</p>;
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
      {options.map((o) => (
        <button key={o.value} type="button" onClick={() => onChange(o.value)} aria-pressed={value === o.value}
          className={cn("rounded-full border px-3 py-1.5 text-[12.5px] transition-all duration-200",
            value === o.value ? "border-black bg-black font-medium text-white dark:border-white dark:bg-white dark:text-black" : "border-black/10 text-neutral-600 hover:border-black/30 hover:text-ink dark:border-white/15 dark:text-neutral-300 dark:hover:border-white/40 dark:hover:text-white")}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function FilterPanel({ filters, onChange, lockCategory = false }: { filters: FilterState; onChange: (f: FilterState) => void; lockCategory?: boolean }) {
  const [open, setOpen] = useState(false);
  const set = (patch: Partial<FilterState>) => onChange({ ...filters, ...patch });
  const activeCount = Object.entries(filters).filter(([k, v]) => v !== EMPTY_FILTERS[k as keyof FilterState] && v !== false && v !== "" && v != null).length;
  const clear = () => onChange({ ...EMPTY_FILTERS, category: lockCategory ? filters.category : "all", q: filters.q });

  const body = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-2 text-[13px] font-semibold text-ink dark:text-white">
          <SlidersHorizontal size={14} /> Filters
          {activeCount > 0 && <span className="rounded-full bg-black px-2 py-0.5 text-[11px] font-medium text-white dark:bg-white dark:text-black">{activeCount}</span>}
        </p>
        <button type="button" onClick={clear} className="flex items-center gap-1 text-xs font-medium text-neutral-400 transition hover:text-ink dark:hover:text-white">
          <RotateCcw size={12} /> Clear all
        </button>
      </div>

      {!lockCategory && (
        <div>
          <SectionLabel>Category</SectionLabel>
          <ChipRow
            value={filters.category}
            onChange={(v) => set({ category: v })}
            options={[{ label: "All", value: "all" }, ...CATEGORIES.map((c) => ({ label: c.label, value: c.slug }))]}
          />
        </div>
      )}

      <div>
        <SectionLabel>Status</SectionLabel>
        <ChipRow
          value={filters.status}
          onChange={(v) => set({ status: v, onlyUpcoming: false })}
          options={[
            { label: "Any", value: "all" }, { label: "Open now", value: "open-now" }, { label: "Upcoming", value: "upcoming" },
            { label: "Closing soon", value: "closing-soon" }, { label: "Closing today", value: "closing-today" }, { label: "Closed", value: "closed" },
          ]}
        />
      </div>

      <div>
        <SectionLabel>Location</SectionLabel>
        <Segmented ariaLabel="Location type" value={filters.locationType} onChange={(v) => set({ locationType: v })}
          options={[{ label: "Any", value: "all" }, { label: "Remote", value: "remote" }, { label: "On-site", value: "onsite" }, { label: "Hybrid", value: "hybrid" }]} />
      </div>

      <div>
        <SectionLabel>Experience</SectionLabel>
        <ChipRow value={filters.experience} onChange={(v) => set({ experience: v })}
          options={[{ label: "Any level", value: "all" }, { label: "Beginner", value: "beginner" }, { label: "Intermediate", value: "intermediate" }, { label: "Advanced", value: "advanced" }]} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <SectionLabel>Ecosystem</SectionLabel>
          <Select aria-label="Blockchain ecosystem" className="rounded-full border-transparent bg-neutral-100 py-2 text-[13px] dark:border-transparent dark:bg-white/10" value={filters.ecosystem} onChange={(e) => set({ ecosystem: e.target.value })}>
            <option value="all">Any chain</option>
            {ECOSYSTEMS.map((e) => <option key={e} value={e}>{e}</option>)}
          </Select>
        </div>
        <div>
          <SectionLabel>Country</SectionLabel>
          <Select aria-label="Country eligibility" className="rounded-full border-transparent bg-neutral-100 py-2 text-[13px] dark:border-transparent dark:bg-white/10" value={filters.country} onChange={(e) => set({ country: e.target.value })}>
            <option value="all">Any country</option>
            {COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </Select>
        </div>
        <div>
          <SectionLabel>Skill</SectionLabel>
          <Select aria-label="Skill" className="rounded-full border-transparent bg-neutral-100 py-2 text-[13px] dark:border-transparent dark:bg-white/10" value={filters.skill} onChange={(e) => set({ skill: e.target.value })}>
            <option value="all">Any skill</option>
            {SKILLS.map((s) => <option key={s} value={s}>{s}</option>)}
          </Select>
        </div>
        <div>
          <SectionLabel>Reward</SectionLabel>
          <Select aria-label="Minimum reward" className="rounded-full border-transparent bg-neutral-100 py-2 text-[13px] dark:border-transparent dark:bg-white/10" value={filters.minReward ?? ""} onChange={(e) => set({ minReward: e.target.value ? Number(e.target.value) : null })}>
            <option value="">Any reward</option><option value="1000">≥ $1k</option><option value="10000">≥ $10k</option><option value="50000">≥ $50k</option><option value="100000">≥ $100k</option>
          </Select>
        </div>
      </div>

      <div className="divide-y divide-black/[0.06] border-t border-black/[0.06] pt-1 dark:divide-white/[0.08] dark:border-white/[0.08]">
        <Toggle label="Beginner friendly" checked={filters.beginnerOnly} onChange={(v) => set({ beginnerOnly: v })} />
        <Toggle label="Paid opportunities" checked={filters.paidOnly} onChange={(v) => set({ paidOnly: v })} />
        <Toggle label="Remote worldwide" checked={filters.remoteWorldwide} onChange={(v) => set({ remoteWorldwide: v })} />
        <Toggle label="Newly added · 14 days" checked={filters.onlyNew} onChange={(v) => set({ onlyNew: v })} />
        <Toggle label="Upcoming only" checked={filters.onlyUpcoming} onChange={(v) => set({ onlyUpcoming: v })} />
      </div>

      <div>
        <SectionLabel>Deadline</SectionLabel>
        <ChipRow value={filters.closingWithinDays ? String(filters.closingWithinDays) : "all"} onChange={(v) => set({ closingWithinDays: v === "all" ? null : Number(v) })}
          options={[{ label: "Any time", value: "all" }, { label: "Closing in 3 days", value: "3" }, { label: "Closing this week", value: "7" }]} />
      </div>
    </div>
  );

  return (
    <>
      <div className="hidden lg:block">
        <div className="sticky top-20">{body}</div>
      </div>
      <div className="lg:hidden">
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex w-full items-center justify-center gap-2 rounded-full bg-neutral-100 py-3 text-sm font-medium text-ink transition active:scale-[0.99] dark:bg-white/10 dark:text-white">
          <SlidersHorizontal size={15} /> Filters {activeCount > 0 && `· ${activeCount} active`}
        </button>
        {open && (
          <div className="mt-3 rounded-[28px] border border-black/[0.06] bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-neutral-950">
            <div className="mx-auto mb-5 h-1 w-10 rounded-full bg-neutral-300 dark:bg-neutral-700" aria-hidden />
            {body}
            <button type="button" onClick={() => setOpen(false)} className="mt-6 w-full rounded-full bg-black py-3 text-sm font-semibold text-white dark:bg-white dark:text-black">Show results</button>
          </div>
        )}
      </div>
    </>
  );
}

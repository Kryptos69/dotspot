"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { ArrowDownWideNarrow, Check, PanelLeftClose, PanelLeftOpen, Search, SearchX, SlidersHorizontal, X } from "lucide-react";
import type { Opportunity } from "@/lib/types";
import { EMPTY_FILTERS, applyFilters, filtersToParams, paramsToFilters, type FilterState } from "@/lib/search";
import { FilterPanel } from "./FilterPanel";
import { OpportunityGrid } from "./OpportunityCard";
import { Button, Input, Select } from "./ui";
import { CATEGORIES } from "@/lib/categories";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 9;

function pretty(v: string) {
  return v.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function ListingExplorer({ opportunities, initialCategory, lockCategory = false }: { opportunities: Opportunity[]; initialCategory?: string; lockCategory?: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [hideDesktop, setHideDesktop] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const urlFilters: FilterState = useMemo(() => {
    const f = paramsToFilters(new URLSearchParams(sp.toString()));
    if (initialCategory) f.category = initialCategory;
    return f;
  }, [sp, initialCategory]);

  // Efficiency: typing filters instantly from local state; the URL (shareable
  // state) syncs quietly after a short pause instead of on every keystroke.
  const [localFilters, setLocalFilters] = useState<FilterState | null>(null);
  const filters: FilterState = localFilters ?? urlFilters;

  const spString = sp.toString();
  useEffect(() => { setLocalFilters(null); }, [spString]);

  const syncTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const setFilters = (f: FilterState) => {
    setLocalFilters(f);
    setVisible(PAGE_SIZE);
    if (syncTimer.current) clearTimeout(syncTimer.current);
    syncTimer.current = setTimeout(() => {
      const params = filtersToParams(f);
      router.replace(`${pathname}${params.toString() ? `?${params.toString()}` : ""}`, { scroll: false });
    }, 350);
  };

  const results = useMemo(() => applyFilters(opportunities, filters), [opportunities, filters]);
  const set = (patch: Partial<FilterState>) => setFilters({ ...filters, ...patch });

  const activeChips: Array<{ label: string; clear: () => void }> = [];
  if (filters.q) activeChips.push({ label: `“${filters.q}”`, clear: () => set({ q: "" }) });
  if (!lockCategory && filters.category !== "all") activeChips.push({ label: CATEGORIES.find((c) => c.slug === filters.category)?.label ?? pretty(filters.category), clear: () => set({ category: "all" }) });
  if (filters.ecosystem !== "all") activeChips.push({ label: filters.ecosystem, clear: () => set({ ecosystem: "all" }) });
  if (filters.country !== "all") activeChips.push({ label: filters.country, clear: () => set({ country: "all" }) });
  if (filters.locationType !== "all") activeChips.push({ label: pretty(filters.locationType), clear: () => set({ locationType: "all" }) });
  if (filters.experience !== "all") activeChips.push({ label: pretty(filters.experience), clear: () => set({ experience: "all" }) });
  if (filters.status !== "all") activeChips.push({ label: pretty(filters.status), clear: () => set({ status: "all" }) });
  if (filters.closingWithinDays) activeChips.push({ label: `Closing in ${filters.closingWithinDays} days`, clear: () => set({ closingWithinDays: null }) });
  if (filters.minReward) activeChips.push({ label: `Reward ≥ $${filters.minReward.toLocaleString()}`, clear: () => set({ minReward: null }) });
  if (filters.skill !== "all") activeChips.push({ label: filters.skill, clear: () => set({ skill: "all" }) });
  if (filters.beginnerOnly) activeChips.push({ label: "Beginner friendly", clear: () => set({ beginnerOnly: false }) });
  if (filters.paidOnly) activeChips.push({ label: "Paid", clear: () => set({ paidOnly: false }) });
  if (filters.remoteWorldwide) activeChips.push({ label: "Remote worldwide", clear: () => set({ remoteWorldwide: false }) });
  if (filters.onlyNew) activeChips.push({ label: "Newly added", clear: () => set({ onlyNew: false }) });
  if (filters.onlyUpcoming) activeChips.push({ label: "Upcoming only", clear: () => set({ onlyUpcoming: false }) });
  if (filters.sort !== "newest") activeChips.push({ label: `Sort: ${pretty(filters.sort)}`, clear: () => set({ sort: "newest" }) });

  const clearAll = () => setFilters({ ...EMPTY_FILTERS, category: lockCategory ? filters.category : "all" });

  const quickChips = [
    { label: "Open now", active: filters.status === "open-now", apply: () => set({ status: filters.status === "open-now" ? "all" : "open-now" }) },
    { label: "Closing in 3 days", active: filters.closingWithinDays === 3, apply: () => set({ closingWithinDays: filters.closingWithinDays === 3 ? null : 3 }) },
    { label: "Closing this week", active: filters.closingWithinDays === 7, apply: () => set({ closingWithinDays: filters.closingWithinDays === 7 ? null : 7 }) },
    { label: "Remote worldwide", active: filters.remoteWorldwide, apply: () => set({ remoteWorldwide: !filters.remoteWorldwide }) },
    { label: "Beginner friendly", active: filters.beginnerOnly, apply: () => set({ beginnerOnly: !filters.beginnerOnly }) },
    { label: "Paid", active: filters.paidOnly, apply: () => set({ paidOnly: !filters.paidOnly }) },
    { label: "Newly added", active: filters.onlyNew, apply: () => set({ onlyNew: !filters.onlyNew }) },
  ];

  return (
    <div className={cn("grid items-start gap-8", hideDesktop ? "lg:grid-cols-1" : "lg:grid-cols-[280px_1fr]")}>
      <aside
        aria-label="Filters"
        className={cn(
          "rounded-[24px] border border-black/[0.06] bg-white p-5 dark:border-white/10 dark:bg-neutral-900 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:dark:bg-transparent",
          mobileOpen ? "block" : "hidden",
          hideDesktop ? "lg:hidden" : "lg:block"
        )}
      >
        <div className="lg:sticky lg:top-20 lg:max-h-[calc(100vh-104px)] lg:overflow-y-auto lg:pb-4 lg:pr-2 no-scrollbar">
          <FilterPanel filters={filters} onChange={setFilters} lockCategory={lockCategory} />
          <button type="button" onClick={() => setMobileOpen(false)} className="mt-5 w-full rounded-full bg-black py-3 text-sm font-semibold text-white dark:bg-white dark:text-black lg:hidden">
            Show {results.length} results
          </button>
        </div>
      </aside>

      <div className="min-w-0">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
            <Input value={filters.q} onChange={(e) => set({ q: e.target.value })} placeholder="Search titles, organisations, skills, ecosystems…" aria-label="Search opportunities" className="rounded-full border-black/[0.06] bg-white/60 pl-11 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] backdrop-blur-md dark:border-white/10 dark:bg-white/10 dark:shadow-none" />
          </div>
          <div className="flex items-center gap-2">
            {/* Mobile: open/close filter sheet */}
            <button type="button" onClick={() => setMobileOpen((v) => !v)} aria-expanded={mobileOpen}
              className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-neutral-100 px-4 text-[13px] font-medium leading-none text-ink transition active:scale-[0.98] dark:bg-white/10 dark:text-white lg:hidden">
              <SlidersHorizontal size={15} className="shrink-0" /> {mobileOpen ? "Hide filters" : "Filters"}
              {activeChips.length > 0 && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-black px-1 text-[10px] font-semibold leading-none text-white dark:bg-white dark:text-black">{activeChips.length}</span>}
            </button>
            {/* Desktop: hide/show panel for a full-width board */}
            <button type="button" onClick={() => setHideDesktop((v) => !v)} aria-expanded={!hideDesktop}
              className="hidden h-11 shrink-0 items-center gap-2 rounded-full bg-neutral-100 px-4 text-[13px] font-medium leading-none text-ink transition hover:bg-neutral-200 active:scale-[0.98] dark:bg-white/10 dark:text-white dark:hover:bg-white/15 lg:inline-flex">
              {hideDesktop ? <PanelLeftOpen size={15} className="shrink-0" /> : <PanelLeftClose size={15} className="shrink-0" />}
              {hideDesktop ? "Show filters" : "Hide filters"}
            </button>
            <label className="flex h-11 shrink-0 items-center gap-2 rounded-full bg-neutral-100 pl-3.5 pr-1 dark:bg-white/10">
              <ArrowDownWideNarrow size={15} className="shrink-0 text-neutral-500" aria-hidden />
              <span className="sr-only">Sort by</span>
              <Select value={filters.sort} onChange={(e) => set({ sort: e.target.value as FilterState["sort"] })} className="h-9 w-auto rounded-full border-transparent bg-transparent py-0 pl-0 pr-1 text-[13px] leading-none dark:bg-transparent" aria-label="Sort opportunities">
                <option value="newest">Newest first</option>
                <option value="deadline">Deadline: soonest</option>
                <option value="reward">Highest reward</option>
                <option value="relevance">Most relevant</option>
              </Select>
            </label>
          </div>
        </div>

        {/* Quick filters */}
        <div className="no-scrollbar mb-4 flex gap-2 overflow-x-auto pb-1" aria-label="Quick filters">
          {quickChips.map((chip) => (
            <button key={chip.label} type="button" onClick={chip.apply} aria-pressed={chip.active}
              className={cn("inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[13px] transition-all duration-200 active:scale-95",
                chip.active ? "border-black bg-black font-medium text-white dark:border-white dark:bg-white dark:text-black" : "border-black/10 text-neutral-600 hover:border-black/30 hover:text-ink dark:border-white/15 dark:text-neutral-300 dark:hover:border-white/40 dark:hover:text-white")}>
              {chip.active && <Check size={13} strokeWidth={3} aria-hidden />}
              {chip.label}
            </button>
          ))}
        </div>

        {/* Active filters — removable, obvious state */}
        {activeChips.length > 0 && (
          <div className="mb-4 flex flex-wrap items-center gap-2" aria-label="Active filters">
            {activeChips.map((chip) => (
              <span key={chip.label} className="inline-flex items-center gap-1.5 rounded-full bg-neutral-100 py-1.5 pl-3 pr-1.5 text-[13px] font-medium text-ink dark:bg-white/10 dark:text-white">
                {chip.label}
                <button type="button" onClick={chip.clear} aria-label={`Remove filter ${chip.label}`} className="grid h-5 w-5 place-items-center rounded-full bg-black/10 transition hover:bg-black hover:text-white dark:bg-white/15 dark:hover:bg-white dark:hover:text-black">
                  <X size={11} strokeWidth={3} />
                </button>
              </span>
            ))}
            <button type="button" onClick={clearAll} className="text-[13px] font-medium text-neutral-400 underline-offset-4 transition hover:text-ink hover:underline dark:hover:text-white">Clear all</button>
          </div>
        )}

        <p className="mb-2 text-sm text-neutral-500 dark:text-neutral-400" role="status">
          <strong className="text-ink dark:text-white">{results.length}</strong> {results.length === 1 ? "opportunity" : "opportunities"} found
          {filters.q && <> for “<span className="font-medium text-ink dark:text-white">{filters.q}</span>”</>}
        </p>

        {results.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <SearchX size={32} className="mx-auto text-neutral-300 dark:text-neutral-600" />
            <h2 className="mt-4 text-lg font-semibold text-ink dark:text-white">No opportunities match your filters</h2>
            <p className="mx-auto mt-1 max-w-sm text-sm text-neutral-500">Try removing a filter or broadening your search. New listings are added automatically every sync.</p>
            <Button className="mt-5" onClick={clearAll}>Clear all filters</Button>
          </div>
        ) : (
          <>
            <OpportunityGrid items={results.slice(0, visible)} />
            {visible < results.length && (
              <div className="mt-8 text-center">
                <Button variant="secondary" onClick={() => setVisible((v) => v + PAGE_SIZE)}>Show more ({results.length - visible} remaining)</Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

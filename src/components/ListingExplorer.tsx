"use client";
import { useMemo, useState } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { ArrowDownWideNarrow, Search, SearchX } from "lucide-react";
import type { Opportunity } from "@/lib/types";
import { applyFilters, filtersToParams, paramsToFilters, type FilterState } from "@/lib/search";
import { FilterPanel } from "./FilterPanel";
import { OpportunityGrid } from "./OpportunityCard";
import { Button, Input, Select } from "./ui";

const PAGE_SIZE = 9;

export function ListingExplorer({ opportunities, initialCategory, lockCategory = false }: { opportunities: Opportunity[]; initialCategory?: string; lockCategory?: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [visible, setVisible] = useState(PAGE_SIZE);

  const filters: FilterState = useMemo(() => {
    const f = paramsToFilters(new URLSearchParams(sp.toString()));
    if (initialCategory) f.category = initialCategory;
    return f;
  }, [sp, initialCategory]);

  const results = useMemo(() => applyFilters(opportunities, filters), [opportunities, filters]);

  const setFilters = (f: FilterState) => {
    const params = filtersToParams(f);
    // Keep category out of URL on locked category pages for cleaner links, still honoured via initialCategory.
    router.replace(`${pathname}${params.toString() ? `?${params.toString()}` : ""}`, { scroll: false });
    setVisible(PAGE_SIZE);
  };

  const set = (patch: Partial<FilterState>) => setFilters({ ...filters, ...patch });

  return (
    <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
      <FilterPanel filters={filters} onChange={setFilters} lockCategory={lockCategory} />
      <div>
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
            <Input value={filters.q} onChange={(e) => set({ q: e.target.value })} placeholder="Search titles, organisations, skills, ecosystems…" aria-label="Search opportunities" className="rounded-full py-2.5 pl-10" />
          </div>
          <label className="flex items-center gap-2 text-sm text-neutral-500">
            <ArrowDownWideNarrow size={16} aria-hidden />
            <span className="sr-only">Sort by</span>
            <Select value={filters.sort} onChange={(e) => set({ sort: e.target.value as FilterState["sort"] })} className="w-auto rounded-full py-2.5" aria-label="Sort opportunities">
              <option value="newest">Newest first</option>
              <option value="deadline">Deadline: soonest</option>
              <option value="reward">Highest reward</option>
              <option value="relevance">Most relevant</option>
            </Select>
          </label>
        </div>

        {/* Quick filters — one tap, all state in the URL */}
        <div className="no-scrollbar mb-5 flex gap-2 overflow-x-auto pb-1" aria-label="Quick filters">
          {[
            { label: "Open now", active: filters.status === "open-now", apply: () => set({ status: filters.status === "open-now" ? "all" : "open-now" }) },
            { label: "Closing in 3 days", active: filters.closingWithinDays === 3, apply: () => set({ closingWithinDays: filters.closingWithinDays === 3 ? null : 3 }) },
            { label: "Closing this week", active: filters.closingWithinDays === 7, apply: () => set({ closingWithinDays: filters.closingWithinDays === 7 ? null : 7 }) },
            { label: "Remote worldwide", active: filters.remoteWorldwide, apply: () => set({ remoteWorldwide: !filters.remoteWorldwide }) },
            { label: "Beginner friendly", active: filters.beginnerOnly, apply: () => set({ beginnerOnly: !filters.beginnerOnly }) },
            { label: "Paid", active: filters.paidOnly, apply: () => set({ paidOnly: !filters.paidOnly }) },
            { label: "Newly added", active: filters.onlyNew, apply: () => set({ onlyNew: !filters.onlyNew }) },
            { label: "Highest reward", active: filters.sort === "reward", apply: () => set({ sort: filters.sort === "reward" ? "newest" : "reward" }) },
          ].map((chip) => (
            <button key={chip.label} type="button" onClick={chip.apply} aria-pressed={chip.active}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[13px] transition-all duration-200 active:scale-95 ${chip.active ? "border-black bg-black font-medium text-white dark:border-white dark:bg-white dark:text-black" : "border-black/10 text-neutral-600 hover:border-black/30 hover:text-ink dark:border-white/15 dark:text-neutral-300 dark:hover:border-white/40 dark:hover:text-white"}`}>
              {chip.label}
            </button>
          ))}
        </div>

        <p className="mb-5 text-sm text-neutral-500 dark:text-neutral-400" role="status">
          <strong className="text-ink dark:text-white">{results.length}</strong> {results.length === 1 ? "opportunity" : "opportunities"} found
          {filters.q && <> for “<span className="font-medium text-ink dark:text-white">{filters.q}</span>”</>}
        </p>

        {results.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <SearchX size={32} className="mx-auto text-neutral-300 dark:text-neutral-600" />
            <h2 className="mt-4 text-lg font-semibold text-ink dark:text-white">No opportunities match your filters</h2>
            <p className="mx-auto mt-1 max-w-sm text-sm text-neutral-500">Try removing a filter or broadening your search. New listings are added by automatically every sync.</p>
            <Button className="mt-5" onClick={() => setFilters({ ...filters, q: "", ecosystem: "all", country: "all", locationType: "all", experience: "all", status: "all", beginnerOnly: false, paidOnly: false, remoteWorldwide: false, closingWithinDays: null, onlyNew: false, onlyUpcoming: false, minReward: null, skill: "all" })}>
              Clear search filters
            </Button>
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

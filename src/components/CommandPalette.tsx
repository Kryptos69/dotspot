"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CornerDownLeft, Search, X } from "lucide-react";
import { useOpportunities } from "@/lib/hooks";
import { CATEGORIES } from "@/lib/categories";
import { CategoryIcon } from "./CategoryIcon";
import { countdownLabel, deadlineStatus } from "@/lib/deadlines";
import { cn } from "@/lib/utils";
import { UiverseLoader } from "./ui-elements/UiverseLoader";

interface Item { kind: "opportunity" | "category"; id: string; title: string; sub: string; href: string; slug?: string; categorySlug?: string }

/** ⌘K command palette: instant glass search across every listing + category jumps. */
export function CommandPalette() {
  const router = useRouter();
  const { opportunities, loading } = useOpportunities();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOpen((v) => !v); }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("dotspot:open-search", onOpen);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("dotspot:open-search", onOpen); };
  }, []);

  useEffect(() => {
    if (open) {
      setQuery(""); setSelected(0);
      document.body.style.overflow = "hidden";
      const t = setTimeout(() => inputRef.current?.focus(), 60);
      return () => { document.body.style.overflow = ""; clearTimeout(t); };
    }
  }, [open]);

  const items: Item[] = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      const featured = opportunities.filter((o) => o.featured).slice(0, 4).map((o): Item => ({
        kind: "opportunity", id: o.id, slug: o.slug, categorySlug: o.category,
        title: o.title, sub: `${o.organisation} · ${deadlineStatus(o) === "closed" ? "Closed" : countdownLabel(o)}`,
        href: `/opportunities/${o.slug}`,
      }));
      const cats = CATEGORIES.slice(0, 6).map((c): Item => ({ kind: "category", id: c.slug, categorySlug: c.slug, title: c.label, sub: c.group, href: `/${c.slug}` }));
      return [...cats, ...featured];
    }
    const match = opportunities.filter((o) =>
      [o.title, o.organisation, o.description, o.category, ...o.ecosystems, ...o.skills].join(" ").toLowerCase().includes(q)
    );
    return match.slice(0, 8).map((o): Item => ({
      kind: "opportunity", id: o.id, slug: o.slug, categorySlug: o.category,
      title: o.title, sub: `${o.organisation} · ${CATEGORIES.find((c) => c.slug === o.category)?.label ?? o.category} · ${deadlineStatus(o) === "closed" ? "Closed" : countdownLabel(o)}`,
      href: `/opportunities/${o.slug}`,
    }));
  }, [query, opportunities]);

  const go = (item: Item) => { setOpen(false); router.push(item.href); };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setSelected((s) => Math.min(s + 1, items.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setSelected((s) => Math.max(s - 1, 0)); }
    else if (e.key === "Enter" && items[selected]) { e.preventDefault(); go(items[selected]); }
    else if (e.key === "Escape") setOpen(false);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[90] flex items-start justify-center bg-black/50 px-4 pt-[12vh] backdrop-blur-sm"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onMouseDown={() => setOpen(false)}
          role="dialog" aria-modal="true" aria-label="Search opportunities"
        >
          <motion.div
            className="w-full max-w-xl overflow-hidden rounded-[24px] border border-white/20 bg-white/90 shadow-2xl backdrop-blur-2xl dark:bg-neutral-900/90"
            initial={{ opacity: 0, y: 16, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-black/[0.06] px-5 dark:border-white/10">
              <Search size={18} className="shrink-0 text-neutral-400" aria-hidden />
              <input
                ref={inputRef} value={query} onChange={(e) => { setQuery(e.target.value); setSelected(0); }} onKeyDown={onKeyDown}
                placeholder="Search hackathons, grants, jobs, skills…" aria-label="Search opportunities"
                className="h-14 flex-1 bg-transparent text-[15px] text-ink placeholder:text-neutral-400 focus:outline-none dark:text-white"
              />
              <button type="button" onClick={() => setOpen(false)} aria-label="Close search" className="grid h-8 w-8 place-items-center rounded-full text-neutral-400 transition hover:bg-neutral-100 hover:text-ink dark:hover:bg-white/10 dark:hover:text-white">
                <X size={16} />
              </button>
            </div>

            <ul className="max-h-[46vh] overflow-y-auto p-2" role="listbox" aria-label="Search results">
              {loading && items.length === 0 ? (
                <li className="py-6"><UiverseLoader label="Searching" /></li>
              ) : items.length === 0 ? (
                <li className="px-4 py-8 text-center text-sm text-neutral-500">No matches for “{query}”. Try a skill, chain or organisation.</li>
              ) : items.map((item, i) => (
                <li key={`${item.kind}-${item.id}`}>
                  <button
                    type="button" role="option" aria-selected={i === selected}
                    onMouseEnter={() => setSelected(i)} onClick={() => go(item)}
                    className={cn("flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors", i === selected ? "bg-black text-white dark:bg-white dark:text-black" : "text-ink dark:text-white")}
                  >
                    <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-full", i === selected ? "bg-white/15 dark:bg-black/10" : "bg-neutral-100 dark:bg-white/10")}>
                      {item.categorySlug ? <CategoryIcon slug={item.categorySlug as Item["categorySlug"] & never} size={16} /> : <Search size={15} />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{item.title}</span>
                      <span className={cn("block truncate text-xs", i === selected ? "opacity-70" : "text-neutral-500 dark:text-neutral-400")}>{item.sub}</span>
                    </span>
                    {i === selected ? <CornerDownLeft size={14} aria-hidden /> : <ArrowRight size={14} className="opacity-30" aria-hidden />}
                  </button>
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-4 border-t border-black/[0.06] px-5 py-2.5 text-[11px] text-neutral-400 dark:border-white/10">
              <span>↑↓ Navigate</span><span>↵ Open</span><span>esc Close</span>
              <span className="ml-auto hidden sm:inline">Dotspot Search</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

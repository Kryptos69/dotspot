"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Download } from "lucide-react";
import { useOpportunities } from "@/lib/hooks";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/deadlines";

interface CalEvent { date: Date; title: string; slug: string; kind: "deadline" | "event" | "opens"; saved: boolean }

export default function CalendarPage() {
  const { opportunities } = useOpportunities();
  const { saved } = useStore();
  const today = new Date();
  const [cursor, setCursor] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [savedOnly, setSavedOnly] = useState(false);

  const events = useMemo<CalEvent[]>(() => {
    const out: CalEvent[] = [];
    for (const o of opportunities) {
      const isSaved = saved.includes(o.slug);
      if (savedOnly && !isSaved) continue;
      if (o.applicationDeadline) out.push({ date: new Date(o.applicationDeadline), title: o.title, slug: o.slug, kind: "deadline", saved: isSaved });
      if (o.eventStart) out.push({ date: new Date(o.eventStart), title: `${o.title} (starts)`, slug: o.slug, kind: "event", saved: isSaved });
      if (o.applicationStart && new Date(o.applicationStart) > new Date()) out.push({ date: new Date(o.applicationStart), title: `${o.title} (opens)`, slug: o.slug, kind: "opens", saved: isSaved });
    }
    return out.sort((a, b) => +a.date - +b.date);
  }, [opportunities, saved, savedOnly]);

  const year = cursor.getFullYear(), month = cursor.getMonth();
  const firstDay = new Date(year, month, 1);
  const startOffset = (firstDay.getDay() + 6) % 7; // Monday-first
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [...Array(startOffset).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
  while (cells.length % 7 !== 0) cells.push(null);

  const byDay = (day: number) => events.filter((e) => e.date.getFullYear() === year && e.date.getMonth() === month && e.date.getDate() === day);
  const upcoming = events.filter((e) => e.date.getTime() >= new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()).slice(0, 10);
  const monthLabel = new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric" }).format(cursor);
  const kindStyles: Record<CalEvent["kind"], string> = {
    deadline: "bg-red-500", event: "bg-accent", opens: "bg-neutral-500",
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-ink dark:text-white sm:text-4xl">Deadline calendar</h1>
          <p className="mt-1 max-w-xl text-sm text-neutral-500 dark:text-neutral-400">Application deadlines, opening dates and event starts — shown in your local timezone. Times are stored in UTC.</p>
        </div>
        <label className="flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-300">
          <input type="checkbox" checked={savedOnly} onChange={(e) => setSavedOnly(e.target.checked)} className="h-4 w-4 accent-[#111111]" /> Saved only
        </label>
      </div>

      <div className="mt-4 flex flex-wrap gap-4 text-xs text-neutral-500">
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-red-500" /> Deadline</span>
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#111111]" /> Event start</span>
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-neutral-500" /> Applications open</span>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
        <section className="rounded-3xl border border-neutral-200 p-5 dark:border-neutral-800 sm:p-6" aria-label={`Calendar for ${monthLabel}`}>
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-ink dark:text-white">{monthLabel}</h2>
            <div className="flex gap-1.5">
              <button onClick={() => setCursor(new Date(year, month - 1, 1))} aria-label="Previous month" className="grid h-9 w-9 place-items-center rounded-full border border-neutral-300 hover:border-accent dark:border-neutral-700"><ChevronLeft size={16} /></button>
              <button onClick={() => setCursor(new Date(today.getFullYear(), today.getMonth(), 1))} className="rounded-full border border-neutral-300 px-3.5 text-sm font-medium hover:border-accent dark:border-neutral-700">Today</button>
              <button onClick={() => setCursor(new Date(year, month + 1, 1))} aria-label="Next month" className="grid h-9 w-9 place-items-center rounded-full border border-neutral-300 hover:border-accent dark:border-neutral-700"><ChevronRight size={16} /></button>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold uppercase text-neutral-400" aria-hidden>
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <div key={d} className="py-1">{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {cells.map((day, i) => {
              if (!day) return <div key={`empty-${i}`} className="min-h-[76px] rounded-xl bg-neutral-50 dark:bg-neutral-900/60" />;
              const dayEvents = byDay(day);
              const isToday = day === today.getDate() && month === today.getMonth() && year === today.getFullYear();
              return (
                <div key={day} className={cn("min-h-[76px] rounded-xl border p-1.5", isToday ? "border-accent bg-neutral-50 dark:bg-neutral-500/10" : "border-neutral-100 dark:border-neutral-800")}>
                  <p className={cn("text-xs font-semibold", isToday ? "text-accent" : "text-neutral-500 dark:text-neutral-400")}>{day}</p>
                  <div className="mt-1 space-y-1">
                    {dayEvents.slice(0, 3).map((e, j) => (
                      <Link key={j} href={`/opportunities/${e.slug}`} title={e.title} className="flex items-center gap-1 rounded-md bg-white px-1.5 py-0.5 text-[10px] font-medium leading-tight text-ink shadow-sm hover:ring-1 hover:ring-accent dark:bg-neutral-800 dark:text-white">
                        <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", kindStyles[e.kind])} /> <span className="truncate">{e.title}</span>
                      </Link>
                    ))}
                    {dayEvents.length > 3 && <p className="text-[10px] text-neutral-400">+{dayEvents.length - 3} more</p>}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <aside aria-label="Upcoming deadlines">
          <h2 className="mb-4 text-lg font-semibold text-ink dark:text-white">Upcoming</h2>
          {upcoming.length === 0 ? <p className="text-sm text-neutral-500">Nothing upcoming this month{savedOnly ? " among your saved items" : ""}.</p> : (
            <ul className="space-y-2.5">
              {upcoming.map((e, i) => (
                <li key={i} className="rounded-2xl border border-neutral-200 p-4 dark:border-neutral-800">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-neutral-400">{e.kind === "deadline" ? "Deadline" : e.kind === "event" ? "Event" : "Opens"} · {formatDate(e.date.toISOString())}</p>
                      <Link href={`/opportunities/${e.slug}`} className="mt-0.5 block text-sm font-medium text-ink hover:text-accent dark:text-white">{e.title}</Link>
                      {e.saved && <p className="mt-0.5 text-xs text-accent">Saved</p>}
                    </div>
                    {e.kind === "deadline" && <a href={`/api/calendar/${e.slug}.ics`} aria-label={`Download ICS for ${e.title}`} className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-neutral-300 hover:border-accent dark:border-neutral-700"><Download size={14} /></a>}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </div>
  );
}

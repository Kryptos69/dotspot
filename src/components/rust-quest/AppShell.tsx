"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  Code2,
  Trophy,
  Boxes,
  Search,
  Settings,
  Flame,
  ChevronRight,
} from "lucide-react";
import { PATHS } from "@/lib/rust-quest/data";
import { ProgressBar } from "./ui";

const NAV = [
  { href: "/rust-quest/app", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/rust-quest/app/lesson", label: "Lesson", icon: BookOpen },
  { href: "/rust-quest/app/playground", label: "Playground", icon: Code2 },
  { href: "/rust-quest/app/challenges", label: "Challenges", icon: Trophy },
  { href: "/rust-quest/app/visualiser", label: "Visualiser", icon: Boxes },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? "";
  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  return (
    <div className="min-h-screen bg-rq-bg font-geist text-rq-text antialiased">
      <div className="mx-auto flex w-full max-w-[1440px]">
        {/* ---------- Sidebar ---------- */}
        <aside className="sticky top-0 hidden h-screen w-[232px] shrink-0 flex-col border-r border-rq-border bg-rq-surface md:flex">
          <div className="flex h-14 items-center gap-2.5 border-b border-rq-border px-4">
            <span className="flex h-6 w-6 items-center justify-center rounded-[6px] bg-rq-accent font-mono text-[12px] font-bold text-white">
              R
            </span>
            <span className="text-[13px] font-semibold tracking-[-0.01em]">Rust Quest</span>
            <span className="ml-auto font-mono text-[10px] text-rq-muted">v2.0</span>
          </div>

          <nav className="flex-1 space-y-0.5 overflow-y-auto px-2.5 py-3" aria-label="Rust Quest">
            {NAV.map(({ href, label, icon: Icon, exact }) => {
              const active = isActive(href, exact);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`group flex h-8 items-center gap-2.5 rounded-lg px-2.5 text-[13px] transition-colors duration-150 ${
                    active
                      ? "bg-rq-elevated font-medium text-rq-text"
                      : "text-rq-secondary hover:bg-rq-elevated/60 hover:text-rq-text"
                  }`}
                >
                  <Icon size={15} strokeWidth={1.75} className={active ? "text-rq-accent" : "text-rq-muted group-hover:text-rq-secondary"} />
                  {label}
                  {active && <span className="ml-auto h-1 w-1 rounded-full bg-rq-accent" />}
                </Link>
              );
            })}

            <p className="px-2.5 pb-1.5 pt-6 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-rq-muted">
              Learning path
            </p>
            {PATHS.map((m, i) => {
              const done = i === 0 ? 4 : i === 1 ? 2 : 0;
              const pct = Math.round((done / m.lessons.length) * 100);
              return (
                <Link
                  key={m.id}
                  href="/rust-quest/app/lesson"
                  className="block rounded-lg px-2.5 py-2 transition-colors hover:bg-rq-elevated/60"
                >
                  <span className="flex items-center justify-between text-[12.5px] text-rq-secondary">
                    {m.title}
                    <span className="font-mono text-[10px] text-rq-muted">{pct}%</span>
                  </span>
                  <ProgressBar value={pct} className="mt-1.5 h-[3px]" />
                </Link>
              );
            })}
          </nav>

          <div className="space-y-0.5 border-t border-rq-border px-2.5 py-3">
            <div className="flex items-center gap-2.5 px-2.5 py-1.5 text-[12.5px] text-rq-secondary">
              <Search size={14} className="text-rq-muted" />
              <span className="flex-1">Search lessons</span>
              <kbd className="rounded border border-rq-border bg-rq-elevated px-1 font-mono text-[10px] text-rq-muted">⌘K</kbd>
            </div>
            <div className="flex items-center gap-2.5 px-2.5 py-1.5 text-[12.5px] text-rq-secondary">
              <Settings size={14} className="text-rq-muted" />
              Settings
              <span className="ml-auto inline-flex items-center gap-1 font-mono text-[11px] text-rq-warn">
                <Flame size={12} /> 6d
              </span>
            </div>
            <div className="flex items-center gap-2.5 px-2.5 pb-1 pt-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-rq-elevated font-mono text-[10px] font-semibold text-rq-text ring-1 ring-rq-border">
                AA
              </span>
              <span className="min-w-0">
                <span className="block truncate text-[12.5px] font-medium leading-4">A. Anu</span>
                <span className="block font-mono text-[10px] leading-3.5 text-rq-muted">1,240 XP · Level 4</span>
              </span>
              <ChevronRight size={13} className="ml-auto text-rq-muted" />
            </div>
          </div>
        </aside>

        {/* ---------- Main ---------- */}
        <div className="min-w-0 flex-1">{children}</div>
      </div>

      {/* Mobile top bar */}
      <header className="fixed inset-x-0 top-0 z-40 flex h-12 items-center gap-2 border-b border-rq-border bg-rq-surface/95 px-4 backdrop-blur md:hidden">
        <span className="flex h-5 w-5 items-center justify-center rounded bg-rq-accent font-mono text-[11px] font-bold text-white">R</span>
        <span className="text-[13px] font-semibold">Rust Quest</span>
        <nav className="ml-auto flex gap-1" aria-label="Rust Quest">
          {NAV.map(({ href, label, icon: Icon, exact }) => (
            <Link
              key={href}
              href={href}
              aria-label={label}
              className={`flex h-8 w-8 items-center justify-center rounded-lg ${isActive(href, exact) ? "bg-rq-elevated text-rq-accent" : "text-rq-secondary"}`}
            >
              <Icon size={16} strokeWidth={1.75} />
            </Link>
          ))}
        </nav>
      </header>
    </div>
  );
}

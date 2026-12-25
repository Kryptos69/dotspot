"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, Bookmark, CalendarDays, ChevronDown, Compass, Home, LayoutDashboard, LogOut, Plus, Search, Sparkles, User } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { Burger } from "./ui-elements/Burger";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { CATEGORIES } from "@/lib/categories";

const PRIMARY = [
  { href: "/discover", label: "Discover" },
  { href: "/radar", label: "Radar" },
  { href: "/hackathons", label: "Hackathons" },
  { href: "/grants", label: "Grants" },
  { href: "/jobs", label: "Jobs" },
  { href: "/bounties", label: "Bounties" },
];

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, notifications } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [q, setQ] = useState("");
  const unread = notifications.filter((n) => !n.read).length;
  const catRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (catRef.current && !catRef.current.contains(e.target as Node)) setCatOpen(false);
      if (userRef.current && !userRef.current.contains(e.target as Node)) setUserOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  useEffect(() => { setMenuOpen(false); }, [pathname]);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(q.trim() ? `/discover?q=${encodeURIComponent(q.trim())}` : "/discover");
    setMenuOpen(false);
  };

  const linkCls = (href: string) =>
    cn("rounded-full px-3 py-1 text-[13px] transition", pathname === href ? "font-semibold text-ink dark:text-white" : "font-normal text-neutral-500 hover:text-ink dark:text-neutral-400 dark:hover:text-white");

  return (
    <header className="sticky top-0 z-50 border-b border-black/[0.06] bg-white/75 backdrop-blur-xl dark:border-white/[0.08] dark:bg-black/60">
      <div className="mx-auto flex h-[52px] max-w-6xl items-center gap-2 px-4 sm:px-6">
        <Logo />
        <nav className="ml-2 hidden items-center gap-0.5 lg:flex" aria-label="Primary">
          {PRIMARY.map((l) => (
            <Link key={l.href} href={l.href} className={linkCls(l.href)}>{l.label}</Link>
          ))}
          <div className="relative" ref={catRef}>
            <button onClick={() => setCatOpen((v) => !v)} aria-expanded={catOpen} className={cn(linkCls("/__none"), "flex items-center gap-1")}>
              Categories <ChevronDown size={13} className={cn("transition-transform", catOpen && "rotate-180")} />
            </button>
            {catOpen && (
              <div className="absolute left-0 top-full z-50 mt-2 w-64 rounded-2xl border border-black/[0.06] bg-white/95 p-1.5 shadow-2xl backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/95" role="menu">
                {CATEGORIES.map((c) => (
                  <Link key={c.slug} href={`/${c.slug}`} onClick={() => setCatOpen(false)} className="flex items-center justify-between rounded-xl px-3 py-1.5 text-[13px] text-neutral-600 hover:bg-neutral-100 hover:text-ink dark:text-neutral-300 dark:hover:bg-white/10 dark:hover:text-white">
                    {c.label} <span className="text-[11px] text-neutral-400">{c.group}</span>
                  </Link>
                ))}
                <Link href="/calendar" onClick={() => setCatOpen(false)} className="flex items-center justify-between rounded-xl px-3 py-1.5 text-[13px] text-neutral-600 hover:bg-neutral-100 hover:text-ink dark:text-neutral-300 dark:hover:bg-white/10 dark:hover:text-white">
                  Deadline Calendar <CalendarDays size={13} className="text-neutral-400" />
                </Link>
              </div>
            )}
          </div>
        </nav>

        <div className="ml-auto flex items-center gap-1 sm:gap-1.5">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event("dotspot:open-search"))}
            aria-label="Search opportunities (Control K)"
            className="relative hidden w-44 items-center gap-2 rounded-full border border-black/[0.04] bg-white/50 py-1.5 pl-8 pr-2.5 text-left text-[13px] text-neutral-400 shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] backdrop-blur-xl transition hover:bg-white/70 hover:text-neutral-500 dark:border-white/[0.08] dark:bg-white/10 dark:shadow-none dark:hover:bg-white/15 md:flex lg:w-52"
          >
            <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2" />
            <span className="flex-1">Search</span>
            <kbd className="rounded-md bg-black/[0.06] px-1.5 py-0.5 text-[10px] font-medium text-neutral-500 dark:bg-white/10 dark:text-neutral-300">⌘K</kbd>
          </button>
          <Link href="/submit" className="hidden items-center gap-1 rounded-full bg-ink px-3.5 py-1.5 text-[13px] font-medium text-white transition hover:opacity-85 dark:bg-white dark:text-black md:inline-flex">
            <Plus size={14} /> Submit
          </Link>
          <Link href="/notifications" aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`} className="relative grid h-9 w-9 place-items-center rounded-full text-neutral-500 transition hover:bg-neutral-100 hover:text-ink dark:text-neutral-400 dark:hover:bg-white/10 dark:hover:text-white">
            <Bell size={17} />
            {unread > 0 && <span className="absolute right-1.5 top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-black px-0.5 text-[10px] font-bold text-white dark:bg-white dark:text-black">{unread}</span>}
          </Link>
          <ThemeToggle />
          {user ? (
            <div className="relative" ref={userRef}>
              <button onClick={() => setUserOpen((v) => !v)} aria-expanded={userOpen} aria-label="Account menu" className="grid h-9 w-9 place-items-center rounded-full bg-neutral-900 text-[13px] font-semibold text-white transition hover:opacity-85 dark:bg-white dark:text-black">
                {user.name.slice(0, 1).toUpperCase()}
              </button>
              {userOpen && (
                <div className="absolute right-0 top-full z-50 mt-2 w-60 rounded-2xl border border-black/[0.06] bg-white/95 p-1.5 shadow-2xl backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/95" role="menu">
                  <div className="px-3 py-2">
                    <p className="text-sm font-semibold text-ink dark:text-white">{user.name}</p>
                    <p className="truncate text-xs text-neutral-500">{user.email}{user.role === "admin" ? " · Admin" : ""}</p>
                  </div>
                  {[
                    { href: "/profile", label: "Profile", icon: User },
                    { href: "/saved", label: "Saved opportunities", icon: Bookmark },
                    { href: "/my-submissions", label: "My submissions", icon: Plus },
                    { href: "/recommendations", label: "For you", icon: Sparkles },
                    { href: "/calendar", label: "Deadline calendar", icon: CalendarDays },
                    { href: "/preferences", label: "Preferences", icon: ChevronDown },
                  ].map((i) => (
                    <Link key={i.href} href={i.href} onClick={() => setUserOpen(false)} className="flex items-center gap-2.5 rounded-xl px-3 py-1.5 text-[13px] text-neutral-600 hover:bg-neutral-100 hover:text-ink dark:text-neutral-300 dark:hover:bg-white/10 dark:hover:text-white">
                      <i.icon size={15} className="text-neutral-400" /> {i.label}
                    </Link>
                  ))}
                  {user.role === "admin" && (
                    <Link href="/admin" onClick={() => setUserOpen(false)} className="flex items-center gap-2.5 rounded-xl px-3 py-1.5 text-[13px] font-semibold text-ink hover:bg-neutral-100 dark:text-white dark:hover:bg-white/10">
                      <LayoutDashboard size={15} /> Admin dashboard
                    </Link>
                  )}
                  <button onClick={() => { setUserOpen(false); logout(); router.push("/"); }} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-1.5 text-left text-[13px] text-neutral-600 hover:bg-neutral-100 hover:text-ink dark:text-neutral-300 dark:hover:bg-white/10 dark:hover:text-white">
                    <LogOut size={15} /> Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link href="/login" className="hidden rounded-full bg-ink px-3.5 py-1.5 text-[13px] font-medium text-white transition hover:opacity-85 dark:bg-white dark:text-black md:inline-flex">Sign in</Link>
          )}
          <div className="grid h-9 w-9 place-items-center text-ink dark:text-white lg:hidden">
            <Burger checked={menuOpen} onChange={setMenuOpen} label="Toggle menu" />
          </div>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-black/[0.06] bg-white/95 px-4 py-4 backdrop-blur-xl dark:border-white/[0.08] dark:bg-black/90 lg:hidden">
          <form onSubmit={submitSearch} className="relative mb-3 md:hidden" role="search">
            <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search opportunities" aria-label="Search opportunities" className="w-full rounded-full bg-neutral-100 py-2.5 pl-9 pr-3 text-sm text-ink placeholder:text-neutral-400 focus:outline-none dark:bg-white/10 dark:text-white" />
          </form>
          <nav className="divide-y divide-neutral-100 dark:divide-white/[0.06]" aria-label="Mobile">
            {[...PRIMARY, { href: "/calendar", label: "Calendar" }, ...CATEGORIES.slice(0, 6).map((c) => ({ href: `/${c.slug}`, label: c.label }))].map((l, i) => (
              <Link key={`${l.href}-${i}`} href={l.href} onClick={() => setMenuOpen(false)} className="block py-2.5 text-[15px] font-medium text-ink dark:text-white">{l.label}</Link>
            ))}
          </nav>
          <div className="mt-4 flex gap-2 pb-1">
            <Link href="/submit" onClick={() => setMenuOpen(false)} className="flex-1 rounded-full bg-ink py-2.5 text-center text-sm font-medium text-white dark:bg-white dark:text-black">Submit opportunity</Link>
            {!user && <Link href="/login" onClick={() => setMenuOpen(false)} className="flex-1 rounded-full border border-black/15 py-2.5 text-center text-sm font-medium dark:border-white/20">Sign in</Link>}
          </div>
        </div>
      )}
    </header>
  );
}

export function MobileBottomNav() {
  const pathname = usePathname();
  const items = [
    { href: "/", label: "Home", icon: Home },
    { href: "/discover", label: "Discover", icon: Compass },
    { href: "/saved", label: "Saved", icon: Bookmark },
    { href: "/calendar", label: "Calendar", icon: CalendarDays },
    { href: "/profile", label: "Profile", icon: User },
  ];
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-black/[0.06] bg-white/85 backdrop-blur-xl dark:border-white/[0.08] dark:bg-black/70 lg:hidden" aria-label="Mobile bottom navigation">
      <div className="grid grid-cols-5">
        {items.map((i) => {
          const active = pathname === i.href || (i.href !== "/" && pathname.startsWith(i.href));
          return (
            <Link key={i.href} href={i.href} className={cn("flex flex-col items-center gap-0.5 py-2.5 text-[11px]", active ? "font-semibold text-ink dark:text-white" : "text-neutral-400")}>
              <i.icon size={19} strokeWidth={active ? 2.2 : 1.7} /> {i.label}
            </Link>
          );
        })}
      </div>
      <div className="h-[env(safe-area-inset-bottom)]" />
    </nav>
  );
}

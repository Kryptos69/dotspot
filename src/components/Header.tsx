"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, Bookmark, CalendarDays, ChevronDown, Compass, Home, LayoutDashboard, LogOut, Menu, Plus, Search, Sparkles, User, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { CATEGORIES } from "@/lib/categories";

const PRIMARY = [
  { href: "/discover", label: "Discover" },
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

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(q.trim() ? `/discover?q=${encodeURIComponent(q.trim())}` : "/discover");
    setMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-neutral-200/80 bg-white/85 backdrop-blur-md dark:border-neutral-800 dark:bg-[#101114]/85">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        <Logo />
        <nav className="ml-4 hidden items-center gap-1 lg:flex" aria-label="Primary">
          {PRIMARY.map((l) => (
            <Link key={l.href} href={l.href} className={cn("rounded-full px-3 py-1.5 text-sm font-medium transition", pathname === l.href ? "bg-neutral-100 text-ink dark:bg-neutral-800 dark:text-white" : "text-neutral-600 hover:text-ink dark:text-neutral-300 dark:hover:text-white")}>
              {l.label}
            </Link>
          ))}
          <div className="relative" ref={catRef}>
            <button onClick={() => setCatOpen((v) => !v)} aria-expanded={catOpen} className="flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-medium text-neutral-600 transition hover:text-ink dark:text-neutral-300 dark:hover:text-white">
              Categories <ChevronDown size={15} className={cn("transition", catOpen && "rotate-180")} />
            </button>
            {catOpen && (
              <div className="absolute left-0 top-full z-50 mt-2 w-72 rounded-2xl border border-neutral-200 bg-white p-2 shadow-xl dark:border-neutral-800 dark:bg-neutral-900" role="menu">
                {CATEGORIES.map((c) => (
                  <Link key={c.slug} href={`/${c.slug}`} onClick={() => setCatOpen(false)} className="flex items-center justify-between rounded-xl px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-50 dark:text-neutral-200 dark:hover:bg-neutral-800">
                    {c.label} <span className="text-xs text-neutral-400">{c.group}</span>
                  </Link>
                ))}
                <Link href="/calendar" onClick={() => setCatOpen(false)} className="flex items-center justify-between rounded-xl px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-50 dark:text-neutral-200 dark:hover:bg-neutral-800">
                  Deadline Calendar <CalendarDays size={14} className="text-neutral-400" />
                </Link>
              </div>
            )}
          </div>
        </nav>

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <form onSubmit={submitSearch} className="relative hidden md:block" role="search">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search opportunities…" aria-label="Search opportunities"
              className="w-44 rounded-full border border-neutral-200 bg-neutral-50 py-2 pl-9 pr-3 text-sm text-ink placeholder:text-neutral-400 focus:w-60 focus:border-accent focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent/20 dark:border-neutral-800 dark:bg-neutral-900 dark:text-white lg:w-52" />
          </form>
          <Link href="/submit" className="hidden items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800 dark:bg-white dark:text-ink dark:hover:bg-neutral-200 md:inline-flex">
            <Plus size={15} /> Submit
          </Link>
          <Link href="/notifications" aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`} className="relative grid h-10 w-10 place-items-center rounded-full text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800">
            <Bell size={18} />
            {unread > 0 && <span className="absolute right-2 top-2 grid h-4 min-w-4 place-items-center rounded-full bg-accent px-0.5 text-[10px] font-bold text-white">{unread}</span>}
          </Link>
          <ThemeToggle />
          {user ? (
            <div className="relative" ref={userRef}>
              <button onClick={() => setUserOpen((v) => !v)} aria-expanded={userOpen} className="flex items-center gap-1.5 rounded-full py-1 pl-1 pr-2 hover:bg-neutral-100 dark:hover:bg-neutral-800">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-accent text-sm font-semibold text-white" aria-hidden>{user.name.slice(0, 1).toUpperCase()}</span>
                <ChevronDown size={15} className="hidden text-neutral-500 sm:block" />
              </button>
              {userOpen && (
                <div className="absolute right-0 top-full z-50 mt-2 w-64 rounded-2xl border border-neutral-200 bg-white p-2 shadow-xl dark:border-neutral-800 dark:bg-neutral-900" role="menu">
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
                    <Link key={i.href} href={i.href} onClick={() => setUserOpen(false)} className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-50 dark:text-neutral-200 dark:hover:bg-neutral-800">
                      <i.icon size={16} className="text-neutral-400" /> {i.label}
                    </Link>
                  ))}
                  {user.role === "admin" && (
                    <Link href="/admin" onClick={() => setUserOpen(false)} className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-accent hover:bg-emerald-50 dark:hover:bg-emerald-500/10">
                      <LayoutDashboard size={16} /> Admin dashboard
                    </Link>
                  )}
                  <button onClick={() => { setUserOpen(false); logout(); router.push("/"); }} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10">
                    <LogOut size={16} /> Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link href="/login" className="hidden rounded-full bg-ink px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800 dark:bg-white dark:text-ink md:inline-flex">Sign in</Link>
          )}
          <button className="grid h-10 w-10 place-items-center rounded-full text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800 lg:hidden" onClick={() => setMenuOpen((v) => !v)} aria-label="Toggle menu" aria-expanded={menuOpen}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-neutral-200 bg-white px-4 py-4 dark:border-neutral-800 dark:bg-[#101114] lg:hidden">
          <form onSubmit={submitSearch} className="relative mb-4 md:hidden" role="search">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search opportunities…" aria-label="Search opportunities" className="w-full rounded-full border border-neutral-200 bg-neutral-50 py-2.5 pl-9 pr-3 text-sm dark:border-neutral-800 dark:bg-neutral-900" />
          </form>
          <nav className="grid grid-cols-2 gap-1" aria-label="Mobile">
            {[...PRIMARY, { href: "/discover", label: "All opportunities" }, { href: "/calendar", label: "Calendar" }, ...CATEGORIES.slice(0, 6).map((c) => ({ href: `/${c.slug}`, label: c.label }))].map((l, i) => (
              <Link key={`${l.href}-${i}`} href={l.href} onClick={() => setMenuOpen(false)} className="rounded-xl px-3 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50 dark:text-neutral-200 dark:hover:bg-neutral-800">{l.label}</Link>
            ))}
          </nav>
          <div className="mt-4 flex gap-2">
            <Link href="/submit" onClick={() => setMenuOpen(false)} className="flex-1 rounded-full bg-ink py-2.5 text-center text-sm font-medium text-white dark:bg-white dark:text-ink">Submit opportunity</Link>
            {!user && <Link href="/login" onClick={() => setMenuOpen(false)} className="flex-1 rounded-full border border-neutral-300 py-2.5 text-center text-sm font-medium dark:border-neutral-700">Sign in</Link>}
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
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-neutral-200 bg-white/95 backdrop-blur dark:border-neutral-800 dark:bg-[#101114]/95 lg:hidden" aria-label="Mobile bottom navigation">
      <div className="grid grid-cols-5">
        {items.map((i) => {
          const active = pathname === i.href || (i.href !== "/" && pathname.startsWith(i.href));
          return (
            <Link key={i.href} href={i.href} className={cn("flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium", active ? "text-accent" : "text-neutral-500 dark:text-neutral-400")}>
              <i.icon size={19} /> {i.label}
            </Link>
          );
        })}
      </div>
      <div className="h-[env(safe-area-inset-bottom)]" />
    </nav>
  );
}

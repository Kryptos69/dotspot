"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Database, Flag, LayoutDashboard, ListChecks, RefreshCw, Settings, ShieldAlert, Workflow } from "lucide-react";
import type { ReactNode } from "react";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Button } from "./ui";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/opportunities", label: "Opportunities", icon: Database },
  { href: "/admin/sources", label: "Sources", icon: Workflow },
  { href: "/admin/moderation", label: "Moderation queue", icon: ListChecks },
  { href: "/admin/reports", label: "Reports", icon: Flag },
  { href: "/admin/sync-logs", label: "Sync logs", icon: RefreshCw },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const { user, loginDemo } = useStore();
  const pathname = usePathname();
  const isAdmin = user?.role === "admin";

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-red-50 text-red-600 dark:bg-red-500/10"><ShieldAlert size={26} /></span>
        <h1 className="mt-5 text-2xl font-bold text-ink dark:text-white">Admins only</h1>
        <p className="mt-2 text-sm leading-relaxed text-neutral-500">
          This area is protected by server-side role checks and Row Level Security. {user ? "Your account doesn’t have the admin role." : "Sign in with an admin account to continue."}
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Button onClick={() => loginDemo(true)}>Use demo admin</Button>
          <Link href="/login"><Button variant="secondary">Go to sign in</Button></Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-accent dark:text-emerald-400"><ShieldAlert size={13} /> Admin console · signed in as {user.email}</p>
      <h1 className="text-3xl font-bold tracking-tight text-ink dark:text-white">Dotspot administration</h1>
      <nav className="no-scrollbar mt-6 flex gap-2 overflow-x-auto pb-1" aria-label="Admin">
        {NAV.map((n) => {
          const active = n.href === "/admin" ? pathname === "/admin" : pathname.startsWith(n.href);
          return (
            <Link key={n.href} href={n.href} className={cn("flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition",
              active ? "border-ink bg-ink text-white dark:border-white dark:bg-white dark:text-ink" : "border-neutral-300 text-neutral-600 hover:border-accent hover:text-accent dark:border-neutral-700 dark:text-neutral-300")}>
              <n.icon size={15} /> {n.label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-8">{children}</div>
    </div>
  );
}

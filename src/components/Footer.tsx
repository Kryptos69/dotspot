import Link from "next/link";
import { Github, Mail, Twitter } from "lucide-react";
import { Logo } from "./Logo";
import { CATEGORIES } from "@/lib/categories";
import { formatDateTime } from "@/lib/deadlines";

export function Footer({ lastSyncedAt, demoMode }: { lastSyncedAt?: string | null; demoMode?: boolean }) {
  return (
    <footer className="border-t border-neutral-200 bg-neutral-50 dark:border-neutral-800 dark:bg-[#0C0D0F]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">
              Your next Web3 opportunity starts here. Discover jobs, hackathons, grants, bounties and more — everything worth building for, in one place.
            </p>
            <p className="mt-4 text-xs font-medium uppercase tracking-wide text-neutral-400">Discover. Build. Earn. Grow.</p>
            <div className="mt-5 flex gap-2">
              <a href="https://github.com" target="_blank" rel="noopener noreferrer" aria-label="GitHub repository" className="grid h-9 w-9 place-items-center rounded-full border border-neutral-300 text-neutral-600 hover:bg-white dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"><Github size={16} /></a>
              <a href="https://x.com" target="_blank" rel="noopener noreferrer" aria-label="Dotspot on X" className="grid h-9 w-9 place-items-center rounded-full border border-neutral-300 text-neutral-600 hover:bg-white dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"><Twitter size={16} /></a>
              <Link href="/contact" aria-label="Contact us" className="grid h-9 w-9 place-items-center rounded-full border border-neutral-300 text-neutral-600 hover:bg-white dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"><Mail size={16} /></Link>
            </div>
            {lastSyncedAt && (
              <p className="mt-5 text-xs text-neutral-400">
                Last synced {formatDateTime(lastSyncedAt)}{demoMode ? " · demo dataset" : ""}
              </p>
            )}
          </div>
          <nav aria-label="Categories">
            <h3 className="text-sm font-semibold text-ink dark:text-white">Explore</h3>
            <ul className="mt-3 space-y-2 text-sm text-neutral-500 dark:text-neutral-400">
              {CATEGORIES.slice(0, 7).map((c) => <li key={c.slug}><Link className="hover:text-accent" href={`/${c.slug}`}>{c.label}</Link></li>)}
            </ul>
          </nav>
          <nav aria-label="More categories">
            <h3 className="text-sm font-semibold text-ink dark:text-white">More</h3>
            <ul className="mt-3 space-y-2 text-sm text-neutral-500 dark:text-neutral-400">
              {CATEGORIES.slice(7).map((c) => <li key={c.slug}><Link className="hover:text-accent" href={`/${c.slug}`}>{c.label}</Link></li>)}
              <li><Link className="hover:text-accent" href="/calendar">Deadline calendar</Link></li>
            </ul>
          </nav>
          <nav aria-label="Company">
            <h3 className="text-sm font-semibold text-ink dark:text-white">Dotspot</h3>
            <ul className="mt-3 space-y-2 text-sm text-neutral-500 dark:text-neutral-400">
              <li><Link className="hover:text-accent" href="/about">About</Link></li>
              <li><Link className="hover:text-accent" href="/submit">Submit an opportunity</Link></li>
              <li><Link className="hover:text-accent" href="/contact">Contact</Link></li>
              <li><Link className="hover:text-accent" href="/privacy">Privacy Policy</Link></li>
              <li><Link className="hover:text-accent" href="/terms">Terms of Service</Link></li>
              <li><a className="hover:text-accent" href="https://github.com" target="_blank" rel="noopener noreferrer">Contribute on GitHub</a></li>
            </ul>
          </nav>
        </div>
        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-neutral-200 pt-6 text-xs text-neutral-400 dark:border-neutral-800 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Dotspot. Open source under the MIT License.</p>
          <p>Listings link to their original sources. Always verify details on the official page before applying.</p>
        </div>
      </div>
    </footer>
  );
}

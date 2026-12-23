import Link from "next/link";
import { Logo } from "./Logo";
import { SocialRow, SOCIAL_LINKS } from "./Socials";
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
            <div className="mt-5">
              <SocialRow />
              <p className="mt-3 text-xs text-neutral-400">
                <a className="font-medium hover:text-accent" href={SOCIAL_LINKS.x} target="_blank" rel="noopener noreferrer">X @dotsetxyz</a>
                <span aria-hidden> · </span>
                <a className="font-medium hover:text-accent" href={SOCIAL_LINKS.telegram} target="_blank" rel="noopener noreferrer">Telegram</a>
                <span aria-hidden> · </span>
                <a className="font-medium hover:text-accent" href={SOCIAL_LINKS.discord} target="_blank" rel="noopener noreferrer">Discord</a>
              </p>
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
              <li><a className="hover:text-accent" href="https://github.com/Kryptos69/dotspot" target="_blank" rel="noopener noreferrer">Contribute on GitHub</a></li>
              <li><a className="hover:text-accent" href={SOCIAL_LINKS.x} target="_blank" rel="noopener noreferrer">Dotspot on X</a></li>
              <li><a className="hover:text-accent" href={SOCIAL_LINKS.telegram} target="_blank" rel="noopener noreferrer">Telegram community</a></li>
              <li><a className="hover:text-accent" href={SOCIAL_LINKS.discord} target="_blank" rel="noopener noreferrer">Discord community</a></li>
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

import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, CalendarClock, Github, RefreshCw, Search, ShieldCheck } from "lucide-react";
import { getOpportunities } from "@/lib/data";
import { formatDateTime } from "@/lib/deadlines";
import { Button } from "@/components/ui";
import { SocialRow } from "@/components/Socials";

export const metadata: Metadata = { title: "About Dotspot", description: "Dotspot aggregates verified Web3 opportunities — jobs, hackathons, grants and bounties — from official sources, automatically." };

export default async function AboutPage() {
  const { lastSyncedAt, demoMode, opportunities } = await getOpportunities();
  const features = [
    { icon: RefreshCw, title: "Automatically updated", body: "Modular source adapters poll official feeds and programme pages on a schedule (bounties every 3h, jobs & hackathons every 6h, grants every 12h). If a source fails, we keep the last good data and flag it — never fake a successful sync." },
    { icon: BadgeCheck, title: "Verified against the source", body: "Every listing carries its original source URL, an official application link and a last-verified timestamp. Confidence states — verified, under verification, stale — replace false certainty." },
    { icon: CalendarClock, title: "Deadline intelligence", body: "Status (open, closing soon, closing today, upcoming, closed) is computed in UTC and displayed in your timezone. Expired listings move to the archive; history is never deleted." },
    { icon: Search, title: "One search for everything", body: "Search titles, organisations, skills and ecosystems together, with shareable URL filters — category, country, remote, reward, deadline and more." },
    { icon: ShieldCheck, title: "Community, moderated", body: "Anyone can submit an opportunity, but nothing publishes unreviewed. Report broken links, duplicates or suspicious listings and moderators — not algorithms alone — decide." },
  ];
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <p className="text-sm font-semibold uppercase tracking-wide text-accent dark:text-neutral-400">About Dotspot</p>
      <h1 className="mt-2 text-4xl font-bold tracking-tight text-ink dark:text-white sm:text-5xl">Everything worth building for, in one place.</h1>
      <p className="mt-5 text-lg leading-relaxed text-neutral-500 dark:text-neutral-400">
        Web3 opportunities are scattered across dozens of sites, X posts, Telegram groups and GitHub repos. Dotspot aggregates, organises and verifies them — so developers, students, founders, designers and researchers can spend their time building, not hunting.
      </p>
      <p className="mt-3 text-sm text-neutral-400">Currently indexing {opportunities.length} listings from official sources{lastSyncedAt ? ` · last synced ${formatDateTime(lastSyncedAt)}` : ""}{demoMode ? " · demo dataset until Supabase is connected" : ""}.</p>

      <div className="mt-10 space-y-4">
        {features.map((f) => (
          <div key={f.title} className="flex gap-4 rounded-3xl border border-neutral-200 p-6 dark:border-neutral-800">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-neutral-50 text-accent dark:bg-neutral-500/10 dark:text-neutral-300"><f.icon size={20} /></span>
            <div>
              <h2 className="font-semibold text-ink dark:text-white">{f.title}</h2>
              <p className="mt-1 text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">{f.body}</p>
            </div>
          </div>
        ))}
      </div>

      <h2 className="mt-12 text-2xl font-semibold tracking-tight text-ink dark:text-white">Open source</h2>
      <p className="mt-2 leading-relaxed text-neutral-500 dark:text-neutral-400">
        Dotspot is MIT-licensed and built in the open. The highest-leverage contribution is a new source adapter: if a programme publishes an official feed or API, it can be indexed within an hour. See CONTRIBUTING.md in the repository for the adapter guide.
      </p>
      <h2 className="mt-12 text-2xl font-semibold tracking-tight text-ink dark:text-white">Join the community</h2>
      <p className="mt-2 leading-relaxed text-neutral-500 dark:text-neutral-400">Deadline alerts and new-listing drops, wherever builders already hang out:</p>
      <div className="mt-4"><SocialRow /></div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/discover"><Button>Browse opportunities</Button></Link>
        <a href="https://github.com/Kryptos69/dotspot" target="_blank" rel="noopener noreferrer"><Button variant="secondary"><Github size={16} /> View on GitHub</Button></a>
        <Link href="/submit"><Button variant="secondary">Submit an opportunity</Button></Link>
      </div>
    </div>
  );
}

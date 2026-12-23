import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BadgeCheck, CalendarClock, Flame, Search, Sparkles } from "lucide-react";
import { getOpportunities, activeOpportunities } from "@/lib/data";
import { CATEGORIES } from "@/lib/categories";
import { deadlineStatus } from "@/lib/deadlines";
import { CategoryIcon } from "@/components/CategoryIcon";
import { OpportunityGrid } from "@/components/OpportunityCard";
import { SectionHeading } from "@/components/ui";

export const metadata: Metadata = {
  title: "Dotspot — Find your next Web3 opportunity",
  description: "Your next Web3 opportunity starts here. Discover jobs, hackathons, grants, bounties and more. Everything worth building for, in one place.",
};

export default async function HomePage() {
  const { opportunities, demoMode, lastSyncedAt } = await getOpportunities();
  const active = activeOpportunities(opportunities);
  const now = Date.now();
  const closingSoon = active.filter((o) => ["closing-soon", "closing-3-days", "closing-today"].includes(deadlineStatus(o))).sort((a, b) => +new Date(a.applicationDeadline!) - +new Date(b.applicationDeadline!)).slice(0, 3);
  const newest = [...opportunities].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, 3);
  const hackathons = active.filter((o) => o.category === "hackathons").slice(0, 3);
  const grants = active.filter((o) => o.category === "grants").slice(0, 3);
  const jobs = active.filter((o) => ["jobs", "internships"].includes(o.category)).slice(0, 3);
  const bounties = active.filter((o) => ["bounties", "bug-bounties"].includes(o.category)).slice(0, 3);
  const beginner = active.filter((o) => o.beginnerFriendly).slice(0, 3);
  const featured = active.filter((o) => o.featured).slice(0, 3);
  const verifiedList = [...active].filter((o) => o.verificationStatus === "verified").sort((a, b) => +new Date(b.lastVerifiedAt) - +new Date(a.lastVerifiedAt)).slice(0, 3);
  const ecosystems = [...new Set(opportunities.flatMap((o) => o.ecosystems))].slice(0, 10);

  const stats = [
    { label: "Open opportunities", value: active.length },
    { label: "Hackathons live", value: active.filter((o) => o.category === "hackathons").length },
    { label: "Closing within 7 days", value: active.filter((o) => ["closing-soon", "closing-3-days", "closing-today"].includes(deadlineStatus(o))).length },
    { label: "Verified listings", value: opportunities.filter((o) => o.verificationStatus === "verified").length },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="mx-auto max-w-7xl px-4 pb-14 pt-16 text-center sm:px-6 sm:pt-24 lg:px-8">
        <p className="mx-auto inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 text-xs font-medium text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300">
          <Sparkles size={13} className="text-accent" /> Discover. Build. Earn. Grow.
        </p>
        <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-bold leading-[1.08] tracking-tight text-ink dark:text-white sm:text-6xl">
          Your next Web3 opportunity starts here.
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-neutral-500 dark:text-neutral-400 sm:text-lg">
          Discover jobs, hackathons, grants, bounties and more. Everything worth building for, in one place.
        </p>
        <form action="/discover" method="get" className="mx-auto mt-8 flex max-w-xl items-center gap-2 rounded-full border border-neutral-300 bg-white p-1.5 shadow-card focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/20 dark:border-neutral-700 dark:bg-neutral-900" role="search">
          <Search size={18} className="ml-3 shrink-0 text-neutral-400" />
          <label htmlFor="hero-q" className="sr-only">Search opportunities</label>
          <input id="hero-q" name="q" placeholder="Search hackathons, grants, jobs, bounties…" className="min-w-0 flex-1 bg-transparent text-sm text-ink placeholder:text-neutral-400 focus:outline-none dark:text-white" />
          <button type="submit" className="shrink-0 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-white hover:bg-neutral-800 dark:bg-white dark:text-ink">Search</button>
        </form>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs">
          <span className="text-neutral-400">Popular:</span>
          {[["Remote jobs", "/discover?locationType=remote"], ["Beginner friendly", "/discover?beginnerOnly=1"], ["Closing soon", "/discover?closingWithinDays=7"], ["Highest prizes", "/discover?sort=reward"]].map(([label, href]) => (
            <Link key={href} href={href} className="rounded-full border border-neutral-200 px-3 py-1 font-medium text-neutral-600 hover:border-accent hover:text-accent dark:border-neutral-800 dark:text-neutral-300">{label}</Link>
          ))}
        </div>

        <dl className="mx-auto mt-12 grid max-w-2xl grid-cols-2 gap-6 sm:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label}>
              <dt className="order-2 mt-1 text-xs font-medium text-neutral-400">{s.label}</dt>
              <dd className="text-2xl font-bold tracking-tight text-ink dark:text-white">{s.value}</dd>
            </div>
          ))}
        </dl>
        {demoMode && <p className="mt-3 text-xs text-neutral-400">Counts reflect the current dataset{demoMode ? " (demo data until Supabase is connected)" : ""}{lastSyncedAt ? ` · Last synced ${new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(lastSyncedAt))}` : ""}.</p>}
      </section>

      {/* Category tiles */}
      <section className="border-y border-neutral-200 bg-neutral-50 dark:border-neutral-800 dark:bg-[#0C0D0F]" aria-label="Browse by category">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="no-scrollbar flex gap-3 overflow-x-auto pb-1">
            {CATEGORIES.map((c) => {
              const count = active.filter((o) => o.category === c.slug).length;
              return (
                <Link key={c.slug} href={`/${c.slug}`} className="group flex w-40 shrink-0 items-start gap-3 rounded-2xl border border-neutral-200 bg-white p-4 transition hover:border-accent dark:border-neutral-800 dark:bg-neutral-900">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-neutral-100 text-neutral-700 group-hover:bg-blue-50 group-hover:text-accent dark:bg-neutral-800 dark:text-neutral-200 dark:group-hover:text-blue-300"><CategoryIcon slug={c.slug} size={18} /></span>
                  <span>
                    <span className="block text-sm font-semibold leading-tight text-ink dark:text-white">{c.label}</span>
                    <span className="mt-0.5 block text-xs text-neutral-400">{count} open</span>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-16 px-4 py-14 sm:px-6 lg:px-8">
        {featured.length > 0 && (
          <section aria-labelledby="featured-h">
            <div id="featured-h"><SectionHeading title="Featured opportunities" subtitle="Hand-picked by editors and verified against the official source." href="/discover?sort=relevance" /></div>
            <OpportunityGrid items={featured} />
          </section>
        )}
        <section aria-labelledby="new-h">
          <div id="new-h"><SectionHeading title="Newly added" subtitle="The latest listings to hit Dotspot." href="/discover?onlyNew=1" linkLabel="View newest" /></div>
          <OpportunityGrid items={newest} />
        </section>
        {closingSoon.length > 0 && (
          <section aria-labelledby="closing-h" className="rounded-3xl border border-amber-200 bg-amber-50/60 p-6 dark:border-amber-500/20 dark:bg-amber-500/5 sm:p-8">
            <div id="closing-h" className="mb-6 flex items-center gap-2">
              <CalendarClock className="text-amber-600 dark:text-amber-400" size={22} />
              <div>
                <h2 className="text-2xl font-semibold tracking-tight text-ink dark:text-white">Closing soon</h2>
                <p className="text-sm text-neutral-500 dark:text-neutral-400">Deadlines derived automatically from each listing. Times shown in your timezone.</p>
              </div>
            </div>
            <OpportunityGrid items={closingSoon} />
          </section>
        )}
        <section aria-labelledby="hack-h">
          <div id="hack-h"><SectionHeading title="Upcoming hackathons" href="/hackathons" /></div>
          <OpportunityGrid items={hackathons} />
        </section>
        <section aria-labelledby="grants-h">
          <div id="grants-h"><SectionHeading title="Featured grants" subtitle="Ecosystem and public-goods funding currently open." href="/grants" /></div>
          <OpportunityGrid items={grants} />
        </section>
        <section aria-labelledby="jobs-h">
          <div id="jobs-h"><SectionHeading title="Remote Web3 jobs" subtitle="Roles you can do from anywhere, plus paid internships." href="/jobs" /></div>
          <OpportunityGrid items={jobs} />
        </section>
        <section aria-labelledby="bounties-h">
          <div id="bounties-h"><SectionHeading title="Latest bounties" subtitle="Paid tasks and security programmes — coding, design, content and more." href="/bounties" /></div>
          <OpportunityGrid items={bounties} />
        </section>
        <section aria-labelledby="beginner-h">
          <div id="beginner-h"><SectionHeading title="Beginner friendly" subtitle="No experience required to get started." href="/discover?beginnerOnly=1" /></div>
          <OpportunityGrid items={beginner} />
        </section>

        {/* Ecosystems */}
        <section aria-labelledby="eco-h">
          <div id="eco-h"><SectionHeading title="Popular ecosystems" subtitle="Filter the entire board by the chain you build on." href="/discover" linkLabel="Browse all" /></div>
          <div className="flex flex-wrap gap-2.5">
            {ecosystems.map((e) => (
              <Link key={e} href={`/discover?ecosystem=${encodeURIComponent(e)}`} className="rounded-full border border-neutral-200 bg-white px-4 py-2 text-sm font-medium text-ink shadow-sm transition hover:border-accent hover:text-accent dark:border-neutral-800 dark:bg-neutral-900 dark:text-white">
                {e} <span className="ml-1 text-xs text-neutral-400">{opportunities.filter((o) => o.ecosystems.includes(e)).length}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Verified strip */}
        <section aria-labelledby="verified-h" className="rounded-3xl bg-ink px-6 py-10 text-white dark:bg-neutral-900 sm:px-10">
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div className="max-w-lg">
              <h2 className="flex items-center gap-2 text-2xl font-semibold tracking-tight"><BadgeCheck className="text-blue-400" /> Recently verified listings</h2>
              <p className="mt-2 text-sm leading-relaxed text-neutral-400">Every listing carries its original source, an official application link and a last-verified timestamp. If a source fails to sync, we keep the last good data and say so — we never pretend a failed sync succeeded.</p>
              <Link href="/discover" className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-ink hover:bg-neutral-200">Explore verified listings <ArrowRight size={15} /></Link>
            </div>
            <ul className="w-full max-w-sm space-y-3">
              {verifiedList.map((o) => (
                <li key={o.id}>
                  <Link href={`/opportunities/${o.slug}`} className="flex items-center justify-between gap-3 rounded-2xl bg-white/5 px-4 py-3 text-sm hover:bg-white/10">
                    <span className="font-medium">{o.title}</span>
                    <span className="flex items-center gap-1 whitespace-nowrap text-xs text-neutral-400"><Flame size={12} className="text-amber-400" /> {new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(new Date(o.lastVerifiedAt))}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* CTA */}
        <section className="rounded-3xl border border-neutral-200 px-6 py-12 text-center dark:border-neutral-800" aria-label="Submit an opportunity">
          <h2 className="text-2xl font-semibold tracking-tight text-ink dark:text-white sm:text-3xl">Found an opportunity we missed?</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-neutral-500 dark:text-neutral-400">Community submissions go through moderation before publishing — so every listing on Dotspot stays trustworthy.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/submit" className="rounded-full bg-ink px-6 py-3 text-sm font-medium text-white hover:bg-neutral-800 dark:bg-white dark:text-ink">Submit an opportunity</Link>
            <Link href="/about" className="rounded-full border border-neutral-300 px-6 py-3 text-sm font-medium text-ink hover:bg-neutral-50 dark:border-neutral-700 dark:text-white dark:hover:bg-neutral-900">How Dotspot works</Link>
          </div>
        </section>
      </div>
    </div>
  );
}

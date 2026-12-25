import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BadgeCheck, Search } from "lucide-react";
import { getOpportunities, activeOpportunities } from "@/lib/data";
import { CATEGORIES } from "@/lib/categories";
import { deadlineStatus } from "@/lib/deadlines";
import { OpportunityGrid } from "@/components/OpportunityCard";
import { SectionHeading } from "@/components/ui";
import { HeroVideo } from "@/components/HeroVideo";
import { WorkflowDiagram } from "@/components/WorkflowDiagram";
import { MatchFinder } from "@/components/MatchFinder";
import { CountUp, HeroLine, Reveal } from "@/components/motion-primitives";
import { SOCIAL_LINKS, XIcon } from "@/components/Socials";
import { Send, MessagesSquare } from "lucide-react";

export const metadata: Metadata = {
  title: "Dotspot — Find your next Web3 opportunity",
  description: "Your next Web3 opportunity starts here. Discover jobs, hackathons, grants, bounties and more. Everything worth building for, in one place.",
};

export default async function HomePage() {
  const { opportunities, demoMode, lastSyncedAt } = await getOpportunities();
  const active = activeOpportunities(opportunities);
  const closingSoon = active
    .filter((o) => ["closing-soon", "closing-3-days", "closing-today"].includes(deadlineStatus(o)))
    .sort((a, b) => +new Date(a.applicationDeadline!) - +new Date(b.applicationDeadline!))
    .slice(0, 4);
  const newest = [...opportunities].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, 4);
  const hackathons = active.filter((o) => o.category === "hackathons").slice(0, 4);
  const grants = active.filter((o) => o.category === "grants").slice(0, 4);
  const jobs = active.filter((o) => ["jobs", "internships"].includes(o.category)).slice(0, 4);
  const bounties = active.filter((o) => ["bounties", "bug-bounties"].includes(o.category)).slice(0, 4);
  const beginner = active.filter((o) => o.beginnerFriendly).slice(0, 4);
  const featured = active.filter((o) => o.featured).slice(0, 4);
  const ecosystems = [...new Set(opportunities.flatMap((o) => o.ecosystems))];

  const stats = [
    { label: "Open opportunities", value: active.length },
    { label: "Hackathons live", value: active.filter((o) => o.category === "hackathons").length },
    { label: "Closing within 7 days", value: active.filter((o) => ["closing-soon", "closing-3-days", "closing-today"].includes(deadlineStatus(o))).length },
    { label: "Verified listings", value: opportunities.filter((o) => o.verificationStatus === "verified").length },
  ];

  return (
    <div>
      {/* ── Hero film ── */}
      <HeroVideo>
        <p className="text-[12px] font-semibold uppercase tracking-[0.32em] text-white/50">Dotspot</p>
        <h1 className="mt-5 max-w-xl bg-gradient-to-b from-white via-neutral-200 to-neutral-500 bg-clip-text text-[40px] font-medium leading-[1.04] tracking-[-0.03em] text-transparent sm:text-6xl lg:text-[68px]">
          <HeroLine delay={0.05}>Your next <em className="font-serif font-normal italic tracking-normal">Web3</em></HeroLine>
          <HeroLine delay={0.17}>opportunity</HeroLine>
          <HeroLine delay={0.29}>starts here.</HeroLine>
        </h1>
        <p className="mt-6 max-w-md bg-gradient-to-b from-white/85 to-white/45 bg-clip-text text-base leading-relaxed text-transparent sm:text-lg">
          Discover jobs, hackathons, grants, bounties and more. Everything worth building for, in one place.
        </p>

        <form action="/discover" method="get" className="mt-10 flex max-w-md items-center gap-2 rounded-full border border-white/25 bg-white/10 p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_20px_50px_-20px_rgba(0,0,0,0.8)] backdrop-blur-2xl transition focus-within:border-white/50 focus-within:bg-white/15 focus-within:ring-2 focus-within:ring-white/25" role="search">
          <Search size={18} className="ml-3 shrink-0 text-white/60" aria-hidden />
          <label htmlFor="hero-q" className="sr-only">Search opportunities</label>
          <input id="hero-q" name="q" placeholder="Search hackathons, grants, jobs, bounties…" className="min-w-0 flex-1 bg-transparent text-[15px] text-white placeholder:text-white/40 focus:outline-none" />
          <button type="submit" className="shrink-0 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-neutral-200 active:scale-95">Search</button>
        </form>

        <dl className="mt-12 grid max-w-md grid-cols-2 gap-x-6 gap-y-6">
          {stats.map((s) => (
            <div key={s.label}>
              <dd className="text-2xl font-light tracking-tight text-white sm:text-[28px]"><CountUp value={s.value} /></dd>
              <dt className="mt-1 text-[11px] font-medium uppercase tracking-[0.14em] text-white/50">{s.label}</dt>
            </div>
          ))}
        </dl>
        {lastSyncedAt && (
          <p className="mt-5 text-[11px] text-white/40">
            Last synced {new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(lastSyncedAt))}{demoMode ? " · demo dataset until Supabase is connected" : ""}.
          </p>
        )}
      </HeroVideo>

      {/* ── Ecosystem marquee (type only) ── */}
      <div className="marquee-track overflow-hidden border-b border-black/[0.06] py-5 dark:border-white/[0.08]" aria-label="Ecosystems on Dotspot">
        <div className="flex w-max animate-marquee items-center gap-14 pr-14">
          {[...ecosystems, ...ecosystems].map((e, i) => (
            <Link key={`${e}-${i}`} href={`/discover?ecosystem=${encodeURIComponent(e)}`} aria-hidden={i >= ecosystems.length} tabIndex={i >= ecosystems.length ? -1 : undefined}
              className="shrink-0 text-[15px] font-medium tracking-tight text-neutral-400 transition hover:text-ink dark:text-neutral-500 dark:hover:text-white">
              {e}
            </Link>
          ))}
        </div>
      </div>

      {/* ── Categories as editorial index ── */}
      <section id="categories" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-20 sm:px-6 sm:py-28" aria-label="Browse by category">
        <Reveal>
          <SectionHeading title="Browse by category" subtitle="Every open opportunity, organised the way you think about it." href="/discover" linkLabel="All opportunities" />
        </Reveal>
        <Reveal delay={0.08}>
          <ul className="mt-8 grid gap-x-16 md:grid-cols-2">
            {CATEGORIES.map((c) => {
              const count = active.filter((o) => o.category === c.slug).length;
              return (
                <li key={c.slug} className="border-b border-black/[0.08] dark:border-white/10">
                  <Link href={`/${c.slug}`} className="group flex items-baseline justify-between gap-4 py-4">
                    <span className="text-[19px] font-normal tracking-[-0.01em] text-ink transition-transform duration-300 group-hover:translate-x-1 dark:text-white">{c.label}</span>
                    <span className="flex items-center gap-2 text-[13px] text-neutral-400">
                      {count} open
                      <ArrowUpRight size={15} className="text-neutral-300 transition group-hover:text-ink dark:text-neutral-600 dark:group-hover:text-white" aria-hidden />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </Reveal>
      </section>

      {/* ── How it works on light gray ── */}
      <section className="bg-neutral-50 dark:bg-white/[0.03]" aria-labelledby="how-h">
        <div className="mx-auto max-w-6xl px-5 py-24 sm:px-6 sm:py-32">
          <Reveal>
            <div id="how-h" className="mb-14 max-w-2xl">
              <h2 className="text-[32px] font-medium leading-[1.12] tracking-[-0.025em] text-ink dark:text-white sm:text-[44px]">
                From source to your feed, <em className="font-serif font-normal italic">automatically.</em>
              </h2>
              <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-neutral-500 dark:text-neutral-400">The sync engine does the hunting. You get one trustworthy board that is never asleep.</p>
            </div>
          </Reveal>
          <WorkflowDiagram />
        </div>
      </section>

      {/* ── Signature: Match Finder ── */}
      <MatchFinder />

      {/* ── Radar teaser ── */}
      <section className="mx-auto max-w-6xl px-5 pb-24 sm:px-6" aria-label="Dotspot Radar">
        <Reveal>
          <div className="relative overflow-hidden rounded-[28px] bg-black px-6 py-14 text-center text-white sm:px-10">
            <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/[0.07] blur-[80px]" aria-hidden />
            <p className="relative text-[11px] font-semibold uppercase tracking-[0.28em] text-white/40">New · Dotspot Radar</p>
            <h2 className="relative mx-auto mt-4 max-w-lg text-[30px] font-medium leading-[1.15] tracking-[-0.02em] sm:text-[38px]">
              Don’t scroll. <em className="font-serif font-normal italic">Swipe.</em>
            </h2>
            <p className="relative mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-white/60">
              A fast deck of verified opportunities matched to your skills. Right to save, left to skip.
            </p>
            <Link href="/radar" className="relative mt-8 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-black transition hover:bg-neutral-200 active:scale-95">
              Open Radar <ArrowRight size={15} />
            </Link>
          </div>
        </Reveal>
      </section>

      {/* ── Black section: builders / programmes ── */}
      <section className="bg-black text-white" aria-label="Who Dotspot is for">
        <div className="mx-auto grid max-w-6xl gap-14 px-5 py-24 sm:px-6 sm:py-32 md:grid-cols-2 md:gap-0">
          <Reveal>
            <div className="md:pr-14">
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-white/40">For builders</p>
              <h2 className="mt-4 text-[30px] font-medium leading-[1.15] tracking-[-0.02em] sm:text-[38px]">Find your next move, faster.</h2>
              <ul className="mt-8 space-y-4 text-[15px] leading-relaxed text-white/70">
                <li>Save opportunities and watch every deadline in one calendar.</li>
                <li>Follow categories and ecosystems — a feed built around you.</li>
                <li>Apply on the official site, with a verified source behind every listing.</li>
              </ul>
              <Link href="/discover" className="group mt-10 inline-flex items-center gap-2 text-[15px] font-medium text-white">
                Start discovering <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </Reveal>
          <Reveal delay={0.12}>
            <div className="border-t border-white/10 pt-14 md:border-l md:border-t-0 md:pl-14 md:pt-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-white/40">For programmes</p>
              <h2 className="mt-4 text-[30px] font-medium leading-[1.15] tracking-[-0.02em] sm:text-[38px]">Reach the builders who ship.</h2>
              <ul className="mt-8 space-y-4 text-[15px] leading-relaxed text-white/70">
                <li>Submit a hackathon, grant or bounty in two minutes.</li>
                <li>Moderated review keeps your listing trusted.</li>
                <li>Get found by developers, designers and researchers worldwide.</li>
              </ul>
              <Link href="/submit" className="group mt-10 inline-flex items-center gap-2 text-[15px] font-medium text-white">
                Submit an opportunity <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── Statements ── */}
      <section className="mx-auto max-w-6xl px-5 py-24 sm:px-6 sm:py-32" aria-label="Why Dotspot">
        {[
          ["Syncs run around the clock.", "Bounties refresh every few hours; grants and events daily — deadlines recomputed on every pass, in UTC, shown in your timezone."],
          ["Verified before you apply.", "Every listing shows its original source and last-verified time. When a source goes stale, we say so — plainly."],
          ["One place, every ecosystem.", "Ethereum to Solana, Avalanche to NEAR. Search it all; filter by what actually matters to you."],
        ].map(([title, body], i) => (
          <Reveal key={title} delay={i * 0.04}>
            <div className="grid gap-2 border-t border-black/[0.08] py-10 last:border-b dark:border-white/10 sm:grid-cols-[80px_1fr] sm:gap-8">
              <span className="pt-1.5 text-sm font-medium text-neutral-300 dark:text-neutral-600" aria-hidden>0{i + 1}</span>
              <div className="max-w-2xl">
                <h3 className="text-[26px] font-medium leading-tight tracking-[-0.02em] text-ink dark:text-white sm:text-[32px]">{title}</h3>
                <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-neutral-500 dark:text-neutral-400">{body}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </section>

      {/* ── Listings (editorial rows) ── */}
      <div className="mx-auto max-w-6xl space-y-24 px-5 pb-24 sm:px-6">
        {featured.length > 0 && (
          <section aria-labelledby="featured-h">
            <div id="featured-h"><SectionHeading title="Featured" subtitle="Verified against the official source, hand-picked by editors." href="/discover?sort=relevance" /></div>
            <OpportunityGrid items={featured} />
          </section>
        )}
        <section aria-labelledby="new-h">
          <div id="new-h"><SectionHeading title="Newly added" href="/discover?onlyNew=1" linkLabel="View newest" /></div>
          <OpportunityGrid items={newest} />
        </section>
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
          <div id="bounties-h"><SectionHeading title="Latest bounties" subtitle="Paid work — coding, design, research and security." href="/bounties" /></div>
          <OpportunityGrid items={bounties} />
        </section>
        <section aria-labelledby="beginner-h">
          <div id="beginner-h"><SectionHeading title="Beginner friendly" subtitle="No experience required to get started." href="/discover?beginnerOnly=1" /></div>
          <OpportunityGrid items={beginner} />
        </section>
      </div>

      {/* ── Closing soon, on black ── */}
      {closingSoon.length > 0 && (
        <section className="bg-black text-white" aria-labelledby="closing-h">
          <div className="mx-auto max-w-6xl px-5 py-24 sm:px-6 sm:py-28">
            <div className="mb-4 flex items-end justify-between gap-4">
              <div>
                <h2 id="closing-h" className="text-[26px] font-medium leading-tight tracking-[-0.02em] sm:text-[34px]">Closing soon</h2>
                <p className="mt-1.5 text-sm text-white/50">Computed automatically from every listing. Shown in your timezone.</p>
              </div>
              <Link href="/discover?closingWithinDays=7" className="group inline-flex shrink-0 items-center gap-1 text-[13px] font-medium text-white/60 transition hover:text-white">
                View all <span aria-hidden className="transition-transform group-hover:translate-x-0.5">→</span>
              </Link>
            </div>
            <OpportunityGrid items={closingSoon} dark />
          </div>
        </section>
      )}

      {/* ── Community ── */}
      <section className="mx-auto max-w-6xl px-5 py-24 sm:px-6 sm:py-32" aria-label="Join the Dotspot community">
        <Reveal>
          <div className="max-w-2xl">
            <h2 className="text-[32px] font-medium leading-[1.12] tracking-[-0.025em] text-ink dark:text-white sm:text-[44px]">
              Find your next opportunity — <em className="font-serif font-normal italic">together.</em>
            </h2>
            <p className="mt-4 flex items-center gap-2 text-[15px] text-neutral-500 dark:text-neutral-400">
              <BadgeCheck size={16} className="text-ink dark:text-white" aria-hidden />
              Daily drops and deadline alerts, wherever builders already are.
            </p>
          </div>
        </Reveal>
        <div className="mt-10 border-t border-black/[0.08] dark:border-white/10">
          {[
            { label: "X — @dotsetxyz", sub: "Announcements and new-listing drops", href: SOCIAL_LINKS.x, icon: <XIcon size={17} /> },
            { label: "Telegram", sub: "Deadline alerts and builder chat", href: SOCIAL_LINKS.telegram, icon: <Send size={16} /> },
            { label: "Discord", sub: "Community, feedback and submissions help", href: SOCIAL_LINKS.discord, icon: <MessagesSquare size={17} /> },
          ].map((s, i) => (
            <Reveal key={s.label} delay={i * 0.06}>
              <a href={s.href} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-5 border-b border-black/[0.08] py-6 dark:border-white/10">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-neutral-100 text-ink transition group-hover:bg-black group-hover:text-white dark:bg-white/10 dark:text-white dark:group-hover:bg-white dark:group-hover:text-black">{s.icon}</span>
                <span className="flex-1">
                  <span className="block text-[19px] font-normal tracking-[-0.01em] text-ink transition-transform duration-300 group-hover:translate-x-1 dark:text-white">{s.label}</span>
                  <span className="mt-0.5 block text-[13px] text-neutral-500 dark:text-neutral-400">{s.sub}</span>
                </span>
                <ArrowUpRight size={18} className="text-neutral-300 transition group-hover:text-ink dark:text-neutral-600 dark:group-hover:text-white" aria-hidden />
              </a>
            </Reveal>
          ))}
        </div>
        <Reveal delay={0.1}>
          <p className="mt-10 text-sm text-neutral-500 dark:text-neutral-400">
            Found something we missed?{" "}
            <Link href="/submit" className="group inline-flex items-center gap-1 font-medium text-ink underline decoration-neutral-300 underline-offset-4 transition hover:decoration-ink dark:text-white dark:decoration-neutral-600 dark:hover:decoration-white">
              Submit an opportunity <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
          </p>
        </Reveal>
      </section>
    </div>
  );
}

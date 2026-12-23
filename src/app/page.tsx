import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BadgeCheck, CalendarClock, Check, Flame, Search } from "lucide-react";
import { getOpportunities, activeOpportunities } from "@/lib/data";
import { CATEGORIES } from "@/lib/categories";
import { deadlineStatus } from "@/lib/deadlines";
import { CategoryIcon } from "@/components/CategoryIcon";
import { OpportunityGrid } from "@/components/OpportunityCard";
import { SectionHeading } from "@/components/ui";
import { HeroVisual } from "@/components/HeroVisual";
import { WorkflowDiagram } from "@/components/WorkflowDiagram";
import { CountUp, HeroLine, Reveal } from "@/components/motion-primitives";
import { SocialPills, SocialRow, SOCIAL_LINKS, XIcon } from "@/components/Socials";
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
    .slice(0, 3);
  const newest = [...opportunities].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, 3);
  const hackathons = active.filter((o) => o.category === "hackathons").slice(0, 3);
  const grants = active.filter((o) => o.category === "grants").slice(0, 3);
  const jobs = active.filter((o) => ["jobs", "internships"].includes(o.category)).slice(0, 3);
  const bounties = active.filter((o) => ["bounties", "bug-bounties"].includes(o.category)).slice(0, 3);
  const beginner = active.filter((o) => o.beginnerFriendly).slice(0, 3);
  const featured = active.filter((o) => o.featured).slice(0, 3);
  const verifiedList = [...active].filter((o) => o.verificationStatus === "verified").sort((a, b) => +new Date(b.lastVerifiedAt) - +new Date(a.lastVerifiedAt)).slice(0, 3);
  const ecosystems = [...new Set(opportunities.flatMap((o) => o.ecosystems))];
  const heroItems = [...new Map([...featured, ...closingSoon, ...hackathons, ...grants].map((o) => [o.id, o])).values()].slice(0, 4);

  const stats = [
    { label: "Open opportunities", value: active.length },
    { label: "Hackathons live", value: active.filter((o) => o.category === "hackathons").length },
    { label: "Closing within 7 days", value: active.filter((o) => ["closing-soon", "closing-3-days", "closing-today"].includes(deadlineStatus(o))).length },
    { label: "Verified listings", value: opportunities.filter((o) => o.verificationStatus === "verified").length },
  ];

  return (
    <div>
      {/* ── Hero: dark panel, emerald glow (reference-video inspired), animated feed ── */}
      <section className="px-3 pt-3 sm:px-5 sm:pt-5" aria-label="Introduction">
        <div className="relative overflow-hidden rounded-[28px] bg-black text-white sm:rounded-[36px]">
          <div className="dot-grid absolute inset-0" aria-hidden />
          <div className="absolute -top-40 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-mint/25 blur-[120px]" aria-hidden />
          <div className="absolute -left-32 top-1/3 h-72 w-72 rounded-full bg-teal-500/15 blur-[100px]" aria-hidden />
          <div className="absolute -right-32 bottom-0 h-72 w-72 rounded-full bg-emerald-600/20 blur-[100px]" aria-hidden />

          <div className="relative mx-auto max-w-5xl px-5 pb-16 pt-16 text-center sm:px-8 sm:pb-20 sm:pt-24">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-neutral-300 backdrop-blur">
              <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-mint" aria-hidden />
              {active.length} opportunities · synced automatically
            </p>

            <h1 className="mx-auto mt-7 max-w-4xl text-[42px] font-semibold leading-[1.02] tracking-[-0.035em] sm:text-7xl lg:text-[86px]">
              <HeroLine delay={0.05}>Your next <em className="text-gradient-mint font-serif font-normal italic tracking-normal">Web3</em></HeroLine>
              <HeroLine delay={0.16}>opportunity</HeroLine>
              <HeroLine delay={0.27}>starts here.</HeroLine>
            </h1>

            <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-neutral-400 sm:text-lg">
              Discover jobs, hackathons, grants, bounties and more. Everything worth building for, in one place.
            </p>

            <form action="/discover" method="get" className="mx-auto mt-9 flex max-w-xl items-center gap-2 rounded-full bg-white p-1.5 shadow-glow focus-within:ring-2 focus-within:ring-mint/60" role="search">
              <Search size={18} className="ml-3 shrink-0 text-neutral-400" aria-hidden />
              <label htmlFor="hero-q" className="sr-only">Search opportunities</label>
              <input id="hero-q" name="q" placeholder="Search hackathons, grants, jobs, bounties…" className="min-w-0 flex-1 bg-transparent text-sm text-ink placeholder:text-neutral-400 focus:outline-none" />
              <button type="submit" className="shrink-0 rounded-full bg-black px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-neutral-800">Search</button>
            </form>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs">
              <span className="text-neutral-500">Popular:</span>
              {[["Remote jobs", "/discover?locationType=remote"], ["Beginner friendly", "/discover?beginnerOnly=1"], ["Closing soon", "/discover?closingWithinDays=7"], ["Highest prizes", "/discover?sort=reward"]].map(([label, href]) => (
                <Link key={href} href={href} className="rounded-full border border-white/15 bg-white/5 px-3 py-1 font-medium text-neutral-300 backdrop-blur transition hover:border-mint/60 hover:text-mint">{label}</Link>
              ))}
            </div>

            <dl className="mx-auto mt-12 grid max-w-2xl grid-cols-2 gap-y-6 sm:grid-cols-4">
              {stats.map((s) => (
                <div key={s.label}>
                  <dd className="text-2xl font-semibold tracking-tight text-white sm:text-3xl"><CountUp value={s.value} /></dd>
                  <dt className="mt-1 text-xs font-medium text-neutral-500">{s.label}</dt>
                </div>
              ))}
            </dl>
            {lastSyncedAt && (
              <p className="mt-4 text-[11px] text-neutral-500">
                Last synced {new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(lastSyncedAt))}{demoMode ? " · demo dataset until Supabase is connected" : ""}.
              </p>
            )}

            <HeroVisual items={heroItems} />

            <div className="mt-14">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-neutral-500">Join the community</p>
              <SocialPills className="mt-3.5" />
            </div>
          </div>
        </div>
      </section>

      {/* ── Ecosystem marquee ── */}
      <div className="marquee-track mt-10 overflow-hidden border-y border-neutral-200 py-4 dark:border-neutral-800" aria-label="Ecosystems on Dotspot">
        <div className="flex w-max animate-marquee items-center gap-10 pr-10">
          {[...ecosystems, ...ecosystems].map((e, i) => (
            <Link key={`${e}-${i}`} href={`/discover?ecosystem=${encodeURIComponent(e)}`} aria-hidden={i >= ecosystems.length} tabIndex={i >= ecosystems.length ? -1 : undefined}
              className="flex shrink-0 items-center gap-10 text-sm font-semibold tracking-tight text-neutral-400 transition hover:text-accent dark:text-neutral-500 dark:hover:text-mint">
              {e} <span className="h-1.5 w-1.5 rounded-full bg-mint/70" aria-hidden />
            </Link>
          ))}
        </div>
      </div>

      {/* ── Category tiles ── */}
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8" aria-label="Browse by category">
        <Reveal>
          <div className="no-scrollbar flex gap-3 overflow-x-auto pb-1">
            {CATEGORIES.map((c) => {
              const count = active.filter((o) => o.category === c.slug).length;
              return (
                <Link key={c.slug} href={`/${c.slug}`} className="group flex w-40 shrink-0 items-start gap-3 rounded-2xl border border-neutral-200 bg-white p-4 transition hover:-translate-y-0.5 hover:border-accent hover:shadow-card dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-mint/50">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-neutral-100 text-neutral-700 transition group-hover:bg-mint/15 group-hover:text-accent dark:bg-neutral-800 dark:text-neutral-200 dark:group-hover:text-mint"><CategoryIcon slug={c.slug} size={18} /></span>
                  <span>
                    <span className="block text-sm font-semibold leading-tight text-ink dark:text-white">{c.label}</span>
                    <span className="mt-0.5 block text-xs text-neutral-400">{count} open</span>
                  </span>
                </Link>
              );
            })}
          </div>
        </Reveal>
      </section>

      <div className="mx-auto max-w-7xl space-y-20 px-4 py-16 sm:px-6 lg:px-8">
        {/* ── Motion workflow ── */}
        <section aria-labelledby="how-h">
          <Reveal>
            <div id="how-h" className="mb-10 text-center">
              <h2 className="text-3xl font-semibold tracking-[-0.03em] text-ink dark:text-white sm:text-4xl">From source to your feed, <em className="font-serif font-normal italic text-accent dark:text-mint">automatically</em></h2>
              <p className="mx-auto mt-3 max-w-xl text-sm text-neutral-500 dark:text-neutral-400">Dotspot’s sync engine does the hunting — you get one trustworthy, always-current board.</p>
            </div>
          </Reveal>
          <WorkflowDiagram />
        </section>

        {/* ── For builders / For programmes (dark split cards) ── */}
        <section aria-labelledby="split-h" className="grid gap-5 md:grid-cols-2">
          <Reveal>
            <div className="group relative h-full overflow-hidden rounded-[28px] bg-black p-8 text-white sm:p-10">
              <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-mint/20 blur-[70px] transition group-hover:bg-mint/30" aria-hidden />
              <p className="relative text-xs font-semibold uppercase tracking-[0.18em] text-mint">For builders</p>
              <h2 className="relative mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">Find your next move, faster.</h2>
              <ul className="relative mt-6 space-y-3 text-sm text-neutral-300">
                {["Save opportunities and track every deadline in one calendar", "Follow categories and ecosystems — get a feed built for you", "Apply with confidence: official links, verified sources"].map((t) => (
                  <li key={t} className="flex gap-2.5"><Check size={16} className="mt-0.5 shrink-0 text-mint" /> {t}</li>
                ))}
              </ul>
              <Link href="/discover" className="relative mt-8 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-mint">Start discovering <ArrowRight size={15} /></Link>
            </div>
          </Reveal>
          <Reveal delay={0.12}>
            <div className="group relative h-full overflow-hidden rounded-[28px] bg-black p-8 text-white sm:p-10">
              <div className="absolute -left-20 -top-20 h-56 w-56 rounded-full bg-teal-400/20 blur-[70px] transition group-hover:bg-teal-400/30" aria-hidden />
              <p className="relative text-xs font-semibold uppercase tracking-[0.18em] text-mint">For programmes</p>
              <h2 className="relative mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">Reach the builders who ship.</h2>
              <ul className="relative mt-6 space-y-3 text-sm text-neutral-300">
                {["Submit a hackathon, grant or bounty in two minutes", "Moderated review keeps your listing trusted", "Get found by developers, designers and researchers worldwide"].map((t) => (
                  <li key={t} className="flex gap-2.5"><Check size={16} className="mt-0.5 shrink-0 text-mint" /> {t}</li>
                ))}
              </ul>
              <Link href="/submit" className="relative mt-8 inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold text-white transition hover:border-mint hover:text-mint">Submit an opportunity <ArrowUpRight size={15} /></Link>
            </div>
          </Reveal>
        </section>

        {/* ── Sequential statements (video-style scroll highlights) ── */}
        <section aria-label="Why Dotspot" className="mx-auto max-w-3xl">
          {[
            ["Syncs run around the clock.", "Bounties refresh every few hours; grants and events daily — deadlines recomputed on every pass."],
            ["Verified before you apply.", "Every listing shows its original source and last-verified time. Stale? We say so."],
            ["One place, every ecosystem.", "Ethereum to Solana, Avalanche to NEAR — search it all, filter by what matters to you."],
          ].map(([title, body], i) => (
            <Reveal key={title} delay={i * 0.05}>
              <div className="flex gap-5 border-t border-neutral-200 py-7 last:border-b dark:border-neutral-800 sm:gap-8">
                <span className="pt-1 text-sm font-semibold text-accent dark:text-mint">0{i + 1}</span>
                <div>
                  <h3 className="text-xl font-semibold tracking-tight text-ink dark:text-white sm:text-2xl">{title}</h3>
                  <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">{body}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </section>

        {/* ── Real listing sections ── */}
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
          <section aria-labelledby="closing-h" className="rounded-[28px] border border-neutral-200 bg-neutral-50 p-6 dark:border-neutral-800 dark:bg-neutral-900 sm:p-8">
            <div id="closing-h" className="mb-6 flex items-center gap-2.5">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-amber-400/15 text-amber-600 dark:text-amber-300"><CalendarClock size={19} /></span>
              <div>
                <h2 className="text-2xl font-semibold tracking-tight text-ink dark:text-white">Closing soon</h2>
                <p className="text-sm text-neutral-500 dark:text-neutral-400">Deadlines derived automatically from each listing. Times shown in your timezone.</p>
              </div>
              <Link href="/discover?closingWithinDays=7" className="ml-auto shrink-0 text-sm font-medium text-accent hover:underline dark:text-mint">View all →</Link>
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

        {/* ── Verified strip ── */}
        <Reveal>
          <section aria-labelledby="verified-h" className="relative overflow-hidden rounded-[28px] bg-black px-6 py-10 text-white sm:px-10">
            <div className="absolute -left-24 top-0 h-64 w-64 rounded-full bg-mint/20 blur-[90px]" aria-hidden />
            <div className="relative flex flex-col items-start justify-between gap-8 sm:flex-row sm:items-center">
              <div className="max-w-lg">
                <h2 className="flex items-center gap-2 text-2xl font-semibold tracking-tight sm:text-3xl"><BadgeCheck className="shrink-0 text-mint" size={26} /> Recently verified listings</h2>
                <p className="mt-3 text-sm leading-relaxed text-neutral-400">Every listing carries its original source, an official application link and a last-verified timestamp. If a source fails to sync, we keep the last good data and say so — we never pretend a failed sync succeeded.</p>
                <Link href="/discover" className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-mint">Explore verified listings <ArrowRight size={15} /></Link>
              </div>
              <ul className="w-full max-w-sm space-y-2.5">
                {verifiedList.map((o) => (
                  <li key={o.id}>
                    <Link href={`/opportunities/${o.slug}`} className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm transition hover:border-mint/40 hover:bg-white/10">
                      <span className="font-medium">{o.title}</span>
                      <span className="flex shrink-0 items-center gap-1 text-xs text-neutral-400"><Flame size={12} className="text-mint" /> {new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(new Date(o.lastVerifiedAt))}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </Reveal>

        {/* ── Community CTA with real socials ── */}
        <Reveal>
          <section className="rounded-[28px] border border-neutral-200 px-6 py-14 text-center dark:border-neutral-800" aria-label="Join the Dotspot community">
            <h2 className="mx-auto max-w-xl text-3xl font-semibold tracking-[-0.03em] text-ink dark:text-white sm:text-4xl">Find your next opportunity — <em className="font-serif font-normal italic text-accent dark:text-mint">together</em></h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">Daily drops, deadline alerts and builder conversations — on X, Telegram and Discord.</p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <a href={SOCIAL_LINKS.x} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-black px-5 py-2.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-mint"><XIcon size={14} /> @dotsetxyz</a>
              <a href={SOCIAL_LINKS.telegram} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-neutral-300 px-5 py-2.5 text-sm font-semibold text-ink transition hover:-translate-y-0.5 hover:border-accent hover:text-accent dark:border-neutral-700 dark:text-white"><Send size={15} /> Telegram</a>
              <a href={SOCIAL_LINKS.discord} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-neutral-300 px-5 py-2.5 text-sm font-semibold text-ink transition hover:-translate-y-0.5 hover:border-accent hover:text-accent dark:border-neutral-700 dark:text-white"><MessagesSquare size={15} /> Discord</a>
            </div>
            <div className="mt-8 flex items-center justify-center gap-3">
              <Link href="/submit" className="text-sm font-medium text-accent hover:underline dark:text-mint">Submit an opportunity →</Link>
              <span className="text-neutral-300 dark:text-neutral-700" aria-hidden>·</span>
              <SocialRow />
            </div>
          </section>
        </Reveal>
      </div>
    </div>
  );
}

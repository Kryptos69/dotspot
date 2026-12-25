import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BadgeCheck, Bookmark, CalendarDays, CheckCircle2, Clock, ExternalLink, Globe2, MapPin, ShieldAlert, Sparkles } from "lucide-react";
import { getOpportunityBySlug, getOpportunities } from "@/lib/data";
import { categoryBySlug } from "@/lib/categories";
import { countdownLabel, deadlineStatus, formatDate, formatDateTime, STATUS_META } from "@/lib/deadlines";
import { formatReward } from "@/lib/utils";
import { Badge } from "@/components/ui";
import { OpportunityGrid } from "@/components/OpportunityCard";
import { CategoryIcon } from "@/components/CategoryIcon";
import { ReportForm } from "@/components/ReportForm";
import { SaveButton } from "@/components/SaveButton";
import { NotifyButton } from "@/components/NotifyButton";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const { opportunity } = await getOpportunityBySlug(slug);
  if (!opportunity) return { title: "Opportunity not found" };
  return {
    title: opportunity.title,
    description: opportunity.description.slice(0, 160),
    openGraph: { title: `${opportunity.title} — ${opportunity.organisation}`, description: opportunity.description.slice(0, 160), type: "article" },
  };
}

export default async function OpportunityDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { opportunity: o, demoMode } = await getOpportunityBySlug(slug);
  if (!o) notFound();
  const cat = categoryBySlug(o.category);
  const status = deadlineStatus(o);
  const meta = STATUS_META[status];
  const reward = formatReward(o);
  const { opportunities } = await getOpportunities();
  const related = opportunities.filter((x) => x.category === o.category && x.slug !== o.slug).slice(0, 3);
  const isClosed = status === "closed";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: o.title,
    description: o.description,
    organizer: { "@type": "Organization", name: o.organisation },
    startDate: o.eventStart || o.applicationStart,
    endDate: o.eventEnd || o.applicationDeadline || undefined,
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Link href={cat ? `/${cat.slug}` : "/discover"} className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-500 hover:text-accent dark:text-neutral-400">
        <ArrowLeft size={15} /> Back to {cat?.label ?? "opportunities"}
      </Link>

      <header className="mt-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge className={meta.tone}>{meta.label}</Badge>
          {o.verificationStatus === "verified" && <Badge className="bg-neutral-50 text-neutral-700 ring-neutral-600/20 dark:bg-neutral-500/10 dark:text-neutral-300"><BadgeCheck size={12} /> Verified source</Badge>}
          {o.verificationStatus === "under_verification" && <Badge className="bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300">Under verification</Badge>}
          {o.verificationStatus === "stale" && <Badge className="bg-neutral-100 text-neutral-500 ring-neutral-500/20 dark:bg-neutral-800 dark:text-neutral-300">Source stale — re-checking</Badge>}
          {o.beginnerFriendly && <Badge className="bg-neutral-50 text-neutral-700 ring-neutral-600/20 dark:bg-neutral-500/10 dark:text-neutral-300">Beginner friendly</Badge>}
          <span className="flex items-center gap-1.5 text-sm text-neutral-500 dark:text-neutral-400"><CategoryIcon slug={o.category} size={15} /> {cat?.label}</span>
        </div>
        <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-ink dark:text-white sm:text-4xl">{o.title}</h1>
        <p className="mt-2 text-lg text-neutral-500 dark:text-neutral-400">{o.organisation}</p>
        <p className="mt-5 max-w-3xl leading-relaxed text-neutral-600 dark:text-neutral-300">{o.description}</p>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          {!isClosed ? (
            <a href={o.applicationUrl} target="_blank" rel="noopener noreferrer sponsored" className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white hover:bg-neutral-800 dark:bg-white dark:text-ink dark:hover:bg-neutral-200">
              Apply on official site <ExternalLink size={15} />
            </a>
          ) : (
            <span className="inline-flex items-center gap-2 rounded-full bg-neutral-200 px-6 py-3 text-sm font-semibold text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400"><Clock size={15} /> Applications closed</span>
          )}
          <SaveButton slug={o.slug} title={o.title} />
          <NotifyButton category={o.category} />
          <a href={o.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline dark:text-neutral-400">View original source <ExternalLink size={13} /></a>
        </div>
        <p className="mt-3 flex items-start gap-1.5 text-xs text-neutral-400"><ShieldAlert size={13} className="mt-0.5 shrink-0" /> Dotspot never asks for wallet connections or seed phrases. Verify pay and terms on the official page before applying.</p>
      </header>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="space-y-8">
          <section className="rounded-2xl border border-neutral-200 p-6 dark:border-neutral-800" aria-label="About this opportunity">
            <h2 className="text-lg font-semibold text-ink dark:text-white">About</h2>
            <p className="mt-3 leading-relaxed text-neutral-600 dark:text-neutral-300">{o.description}</p>
            {o.skills.length > 0 && (
              <>
                <h3 className="mt-6 flex items-center gap-2 text-sm font-semibold text-ink dark:text-white"><Sparkles size={15} className="text-accent" /> Skills that help</h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {o.skills.map((s) => <Badge key={s} className="bg-neutral-100 text-neutral-700 ring-neutral-500/10 dark:bg-neutral-800 dark:text-neutral-200">{s}</Badge>)}
                </div>
              </>
            )}
            {o.ecosystems.length > 0 && (
              <>
                <h3 className="mt-6 text-sm font-semibold text-ink dark:text-white">Ecosystems</h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {o.ecosystems.map((s) => <Badge key={s} className="bg-neutral-50 text-neutral-700 ring-neutral-600/20 dark:bg-neutral-500/10 dark:text-neutral-300">{s}</Badge>)}
                </div>
              </>
            )}
          </section>

          <section className="rounded-2xl border border-neutral-200 p-6 dark:border-neutral-800" aria-label="Verification">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-ink dark:text-white"><CheckCircle2 size={18} className="text-neutral-600" /> Verification &amp; source</h2>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between gap-4"><dt className="text-neutral-400">Verification status</dt><dd className="font-medium capitalize text-ink dark:text-white">{o.verificationStatus.replace("_", " ")}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-neutral-400">Last verified</dt><dd className="font-medium text-ink dark:text-white">{formatDateTime(o.lastVerifiedAt)}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-neutral-400">Last synced</dt><dd className="font-medium text-ink dark:text-white">{formatDateTime(o.lastSyncedAt)}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-neutral-400">Source</dt><dd className="font-medium text-ink dark:text-white">{o.sourceName}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-neutral-400">Demo dataset</dt><dd className="font-medium text-ink dark:text-white">{demoMode ? "Yes — connect Supabase for live data" : "No"}</dd></div>
            </dl>
            <p className="mt-4 text-xs leading-relaxed text-neutral-400">A listing is only marked verified when its details were checked against the original source. Confidence can drop back to “under verification” or “stale” if a sync fails or a deadline passes.</p>
          </section>

          <ReportForm slug={o.slug} title={o.title} />
        </div>

        <aside className="h-fit space-y-4 lg:sticky lg:top-24" aria-label="Key details">
          <div className="rounded-2xl border border-neutral-200 p-6 dark:border-neutral-800">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-400">Key details</h2>
            <dl className="mt-4 space-y-3.5 text-sm">
              {reward && <div><dt className="text-neutral-400">Reward</dt><dd className="mt-0.5 text-base font-semibold text-ink dark:text-white">{reward}</dd></div>}
              <div><dt className="flex items-center gap-1.5 text-neutral-400"><MapPin size={13} /> Location</dt><dd className="mt-0.5 font-medium text-ink dark:text-white">{o.locationLabel} · <span className="capitalize">{o.locationType}</span></dd></div>
              <div><dt className="flex items-center gap-1.5 text-neutral-400"><Globe2 size={13} /> Eligibility</dt><dd className="mt-0.5 font-medium text-ink dark:text-white">{o.countries.includes("Worldwide") ? "Worldwide" : o.countries.join(", ")}</dd></div>
              <div><dt className="flex items-center gap-1.5 text-neutral-400"><CalendarDays size={13} /> Applications open</dt><dd className="mt-0.5 font-medium text-ink dark:text-white">{formatDate(o.applicationStart)}</dd></div>
              <div><dt className="flex items-center gap-1.5 text-neutral-400"><Clock size={13} /> Deadline</dt><dd className="mt-0.5 font-medium text-ink dark:text-white">{o.applicationDeadline ? <>{formatDateTime(o.applicationDeadline)} <span className="text-accent dark:text-neutral-300">({countdownLabel(o)})</span></> : "Rolling / no fixed deadline"}</dd></div>
              {(o.eventStart || o.eventEnd) && <div><dt className="text-neutral-400">Event dates</dt><dd className="mt-0.5 font-medium text-ink dark:text-white">{formatDate(o.eventStart)}{o.eventEnd ? ` – ${formatDate(o.eventEnd)}` : ""}</dd></div>}
              <div><dt className="text-neutral-400">Experience</dt><dd className="mt-0.5 font-medium capitalize text-ink dark:text-white">{o.experienceLevel === "any" ? "Any level" : o.experienceLevel}</dd></div>
            </dl>
            <div className="mt-6 space-y-2 border-t border-neutral-100 pt-4 dark:border-neutral-800">
              <p className="text-xs font-medium uppercase tracking-wide text-neutral-400">Add to calendar</p>
              {o.applicationDeadline && (
                <a className="flex items-center gap-2 rounded-xl border border-neutral-200 px-3 py-2 text-sm font-medium text-ink hover:border-accent dark:border-neutral-700 dark:text-white" href={`/api/calendar/${o.slug}.ics`}>
                  <CalendarDays size={15} className="text-accent" /> Download .ics deadline
                </a>
              )}
              <Link href="/calendar" className="flex items-center gap-2 rounded-xl border border-neutral-200 px-3 py-2 text-sm font-medium text-ink hover:border-accent dark:border-neutral-700 dark:text-white">
                <Bookmark size={15} className="text-accent" /> View in deadline calendar
              </Link>
            </div>
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="mt-14" aria-label="Related opportunities">
          <h2 className="mb-5 text-2xl font-semibold tracking-tight text-ink dark:text-white">More {cat?.label.toLowerCase()}</h2>
          <OpportunityGrid items={related} />
        </section>
      )}
    </div>
  );
}

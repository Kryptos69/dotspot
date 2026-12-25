import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getOpportunities } from "@/lib/data";
import { CATEGORIES, categoryBySlug } from "@/lib/categories";
import { ListingExplorer } from "@/components/ListingExplorer";
import { UiverseLoader } from "@/components/ui-elements/UiverseLoader";
import { CategoryIcon } from "@/components/CategoryIcon";
import { NotifyButton } from "@/components/NotifyButton";
import Link from "next/link";

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const { category } = await params;
  const cat = categoryBySlug(category);
  if (!cat) return { title: "Not found" };
  return { title: `${cat.label} — Web3 opportunities`, description: cat.description };
}

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category: slug } = await params;
  const cat = categoryBySlug(slug);
  if (!cat) notFound();
  const { opportunities } = await getOpportunities();
  const inCategory = opportunities.filter((o) => o.category === slug);
  const openCount = inCategory.filter((o) => o.applicationDeadline === null || new Date(o.applicationDeadline).getTime() > Date.now()).length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-8 max-w-2xl">
        <p className="flex items-center gap-2 text-sm font-medium text-accent dark:text-neutral-400"><CategoryIcon slug={cat.slug} size={16} /> {cat.group} · {openCount} open now</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink dark:text-white sm:text-4xl">{cat.label}</h1>
        <p className="mt-2 text-neutral-500 dark:text-neutral-400">{cat.description}</p>
        <div className="mt-4 flex flex-wrap gap-2 text-sm">
          <Link href="/discover" className="rounded-full border border-neutral-300 px-4 py-1.5 font-medium text-ink hover:bg-neutral-50 dark:border-neutral-700 dark:text-white dark:hover:bg-neutral-900">View everything</Link>
          <Link href={`/discover?closingWithinDays=7`} className="rounded-full border border-neutral-300 px-4 py-1.5 font-medium text-ink hover:bg-neutral-50 dark:border-neutral-700 dark:text-white dark:hover:bg-neutral-900">Closing this week</Link>
          <Link href="/submit" className="rounded-full border border-neutral-300 px-4 py-1.5 font-medium text-ink hover:bg-neutral-50 dark:border-neutral-700 dark:text-white dark:hover:bg-neutral-900">Submit a listing</Link>
          <NotifyButton category={cat.slug} />
        </div>
      </header>
      <Suspense fallback={<div className="py-20"><UiverseLoader label={`Loading ${cat.label.toLowerCase()}`} /></div>}>
        <ListingExplorer opportunities={inCategory} initialCategory={slug} lockCategory />
      </Suspense>
    </div>
  );
}

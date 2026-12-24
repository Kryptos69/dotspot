import type { Metadata } from "next";
import { Suspense } from "react";
import { getOpportunities } from "@/lib/data";
import { ListingExplorer } from "@/components/ListingExplorer";
import { UiverseLoader } from "@/components/ui-elements/UiverseLoader";

export const metadata: Metadata = {
  title: "Discover all opportunities",
  description: "Search and filter Web3 jobs, hackathons, grants, bounties, testnets and more — across every ecosystem, with live deadlines.",
};

export default async function DiscoverPage() {
  const { opportunities } = await getOpportunities();
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-8 max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight text-ink dark:text-white sm:text-4xl">Discover all opportunities</h1>
        <p className="mt-2 text-neutral-500 dark:text-neutral-400">Every open listing across Web3, in one searchable place. Filters are saved in the URL — share any search with a link.</p>
      </header>
      <Suspense fallback={<div className="py-20"><UiverseLoader label="Loading opportunities" /></div>}>
        <ListingExplorer opportunities={opportunities} />
      </Suspense>
    </div>
  );
}

"use client";
import Link from "next/link";
import { Bookmark } from "lucide-react";
import { useStore } from "@/lib/store";
import { useOpportunities } from "@/lib/hooks";
import { AuthGate } from "@/components/AuthGate";
import { OpportunityGrid } from "@/components/OpportunityCard";
import { Button } from "@/components/ui";
import { deadlineStatus } from "@/lib/deadlines";

export default function SavedPage() {
  const { user, saved } = useStore();
  const { opportunities, loading } = useOpportunities();
  if (!user) return <AuthGate title="Saved opportunities" />;
  const items = opportunities.filter((o) => saved.includes(o.slug));
  const closing = items.filter((o) => ["closing-soon", "closing-3-days", "closing-today"].includes(deadlineStatus(o)));

  return (
    <AuthGate>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold tracking-tight text-ink dark:text-white">Saved opportunities</h1>
        <p className="mt-2 text-neutral-500 dark:text-neutral-400">{items.length} saved{closing.length ? ` · ${closing.length} closing within 7 days` : ""}. Deadlines keep updating automatically.</p>
        {loading ? <p className="py-16 text-center text-sm text-neutral-400" role="status">Loading your saved items…</p>
          : items.length === 0 ? (
            <div className="mt-8 rounded-3xl border border-dashed border-neutral-300 px-6 py-16 text-center dark:border-neutral-700">
              <Bookmark size={32} className="mx-auto text-neutral-300" />
              <h2 className="mt-4 text-lg font-semibold text-ink dark:text-white">Nothing saved yet</h2>
              <p className="mx-auto mt-1 max-w-sm text-sm text-neutral-500">Tap the bookmark on any opportunity and it will live here — with deadline reminders.</p>
              <Link href="/discover" className="mt-5 inline-block"><Button>Browse opportunities</Button></Link>
            </div>
          ) : <div className="mt-8"><OpportunityGrid items={items} /></div>}
      </div>
    </AuthGate>
  );
}

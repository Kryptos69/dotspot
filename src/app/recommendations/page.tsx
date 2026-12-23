"use client";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { useStore } from "@/lib/store";
import { useOpportunities } from "@/lib/hooks";
import { AuthGate } from "@/components/AuthGate";
import { OpportunityGrid } from "@/components/OpportunityCard";
import { deadlineStatus } from "@/lib/deadlines";
import type { Opportunity } from "@/lib/types";

export default function RecommendationsPage() {
  const { user, prefs, saved } = useStore();
  const { opportunities, loading } = useOpportunities();
  if (!user) return <AuthGate title="For you" />;
  const ecosystems = user.ecosystems.length ? user.ecosystems : prefs.ecosystems;
  const skills = user.skills.length ? user.skills : prefs.skills;

  const score = (o: Opportunity) => {
    let s = 0;
    if (prefs.followedCategories.includes(o.category)) s += 6;
    s += o.ecosystems.filter((e) => ecosystems.includes(e)).length * 4;
    s += o.skills.filter((sk) => skills.includes(sk)).length * 3;
    if (prefs.country && (o.countries.includes(prefs.country) || o.countries.includes("Worldwide"))) s += 2;
    if (prefs.remoteOnly && o.locationType === "remote") s += 3;
    if (user.remoteOnly && o.locationType === "remote") s += 2;
    if (o.beginnerFriendly && (user.experienceLevel === "beginner" || prefs.experienceLevel === "beginner")) s += 2;
    if (o.featured) s += 2;
    if (o.verificationStatus === "verified") s += 1;
    if (saved.includes(o.slug)) s -= 2;
    return s;
  };

  const ranked = opportunities
    .filter((o) => deadlineStatus(o) !== "closed")
    .map((o) => ({ o, s: score(o) }))
    .sort((a, b) => b.s - a.s)
    .slice(0, 9)
    .map((x) => x.o);

  return (
    <AuthGate>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="flex items-center gap-2 text-3xl font-bold tracking-tight text-ink dark:text-white"><Sparkles className="text-accent" size={26} /> For you</h1>
        <p className="mt-2 max-w-2xl text-neutral-500 dark:text-neutral-400">
          Ranked by your followed categories ({prefs.followedCategories.join(", ") || "none"}), ecosystems ({ecosystems.join(", ") || "any"}), skills ({skills.join(", ") || "any"}){prefs.remoteOnly ? ", remote-only" : ""}.{" "}
          <Link href="/preferences" className="font-medium text-accent hover:underline dark:text-emerald-400">Tune your preferences →</Link>
        </p>
        {loading ? <p className="py-16 text-center text-sm text-neutral-400" role="status">Building your feed…</p>
          : ranked.length ? <div className="mt-8"><OpportunityGrid items={ranked} /></div>
          : <p className="mt-8 text-sm text-neutral-500">No open matches yet — <Link className="font-medium text-accent" href="/preferences">broaden your preferences</Link> or check back after the next sync.</p>}
      </div>
    </AuthGate>
  );
}

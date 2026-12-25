import type { Metadata } from "next";
import { RadarDeck } from "@/components/RadarDeck";

export const metadata: Metadata = {
  title: "Radar — swipe your next opportunity",
  description: "Dotspot Radar: drag right to save, left to skip. A fast, playful way to discover verified Web3 jobs, hackathons, grants and bounties matched to your skills.",
};

export default function RadarPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 pb-24 pt-10 sm:px-6 sm:pt-14">
      <header className="mx-auto mb-7 max-w-xl text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-neutral-400">Dotspot Radar</p>
        <h1 className="mt-3 text-[34px] font-medium leading-[1.1] tracking-[-0.025em] text-ink dark:text-white sm:text-[44px]">
          Swipe your way to your <em className="font-serif font-normal italic">next role</em>
        </h1>
        <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-neutral-500 dark:text-neutral-400">
          Drag right to save, left to skip. Ordered by your skills — arrow keys work too.
        </p>
      </header>
      <RadarDeck />
    </div>
  );
}

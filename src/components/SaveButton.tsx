"use client";
import { Bookmark } from "lucide-react";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export function SaveButton({ slug, title, className }: { slug: string; title: string; className?: string }) {
  const { saved, toggleSaved } = useStore();
  const isSaved = saved.includes(slug);
  return (
    <button onClick={() => toggleSaved(slug)} aria-pressed={isSaved} aria-label={`${isSaved ? "Remove" : "Save"} ${title}`}
      className={cn("inline-flex items-center gap-2 rounded-full border px-5 py-3 text-sm font-medium transition",
        isSaved ? "border-accent bg-neutral-50 text-accent dark:bg-neutral-500/10 dark:text-neutral-300" : "border-neutral-300 text-ink hover:border-accent dark:border-neutral-700 dark:text-white",
        className)}>
      <Bookmark size={16} fill={isSaved ? "currentColor" : "none"} /> {isSaved ? "Saved" : "Save for later"}
    </button>
  );
}

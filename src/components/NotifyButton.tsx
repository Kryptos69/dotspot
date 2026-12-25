"use client";
import { Bell, BellRing } from "lucide-react";
import { useStore } from "@/lib/store";
import { categoryBySlug } from "@/lib/categories";
import type { CategorySlug } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * "Notify me" for a section/category: follows the category in preferences
 * (which drives new-listing alerts + the For You feed) and confirms in-app.
 * Works for guests (stored locally) and signed-in users alike.
 */
export function NotifyButton({ category, variant = "light" }: { category: CategorySlug; variant?: "light" | "dark" }) {
  const { prefs, setPrefs, pushNotification } = useStore();
  const active = prefs.followedCategories.includes(category);
  const label = categoryBySlug(category)?.label ?? category;

  const toggle = () => {
    const followed = active ? prefs.followedCategories.filter((c) => c !== category) : [...prefs.followedCategories, category];
    setPrefs({
      ...prefs,
      followedCategories: followed,
      notifications: { ...prefs.notifications, categoryAlerts: active ? prefs.notifications.categoryAlerts : true },
    });
    pushNotification({
      title: active ? `Notifications off for ${label}` : `Notifications on for ${label}`,
      body: active ? `You won't get new-listing alerts for ${label}.` : `We'll alert you when new ${label.toLowerCase()} are posted. Manage anytime in Preferences.`,
      kind: "system",
      href: "/preferences",
    });
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={active}
      aria-label={active ? `Stop notifications for ${label}` : `Notify me about new ${label}`}
      className={cn(
        "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition active:scale-95",
        variant === "dark"
          ? active ? "bg-white text-black" : "border border-white/25 text-white hover:border-white/60"
          : active
            ? "bg-black text-white dark:bg-white dark:text-black"
            : "border border-black/15 text-ink hover:border-black/40 dark:border-white/20 dark:text-white dark:hover:border-white/50"
      )}
    >
      {active ? <BellRing size={15} /> : <Bell size={15} />}
      {active ? `Notifying · ${label}` : `Notify me · ${label}`}
    </button>
  );
}

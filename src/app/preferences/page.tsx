"use client";
import { useState } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { AuthGate } from "@/components/AuthGate";
import { CATEGORIES } from "@/lib/categories";
import { Button, Field, Input, Select } from "@/components/ui";
import { ECOSYSTEMS, SKILLS, cn } from "@/lib/utils";
import type { CategorySlug, ExperienceLevel } from "@/lib/types";

function Chips({ options, selected, onToggle, labelOf }: { options: string[]; selected: string[]; onToggle: (v: string) => void; labelOf?: (v: string) => string }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button key={o} type="button" onClick={() => onToggle(o)} aria-pressed={selected.includes(o)}
          className={cn("rounded-full border px-3 py-1.5 text-xs font-medium transition", selected.includes(o) ? "border-accent bg-accent text-white" : "border-neutral-300 text-neutral-600 hover:border-accent dark:border-neutral-700 dark:text-neutral-300")}>
          {labelOf ? labelOf(o) : o}
        </button>
      ))}
    </div>
  );
}

function Switch({ label, desc, checked, onChange }: { label: string; desc: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div><p className="text-sm font-medium text-ink dark:text-white">{label}</p><p className="text-xs text-neutral-500">{desc}</p></div>
      <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}
        className={cn("relative h-6 w-11 shrink-0 rounded-full transition", checked ? "bg-accent" : "bg-neutral-300 dark:bg-neutral-700")}>
        <span className={cn("absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all", checked ? "left-[22px]" : "left-0.5")} />
      </button>
    </div>
  );
}

export default function PreferencesPage() {
  const { user, prefs, setPrefs } = useStore();
  const [draft, setDraft] = useState(prefs);
  const [msg, setMsg] = useState("");
  if (!user) return <AuthGate title="Your preferences" />;
  const toggle = (arr: string[], v: string) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  return (
    <AuthGate>
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <h1 className="text-3xl font-bold tracking-tight text-ink dark:text-white">Preferences</h1>
        <p className="mt-1 text-sm text-neutral-500">These shape your “For you” feed and which notifications you receive. Nothing is emailed without your opt-in.</p>

        <form onSubmit={(e) => { e.preventDefault(); setPrefs(draft); setMsg("Preferences saved."); }} className="mt-8 space-y-8 rounded-3xl border border-neutral-200 p-6 dark:border-neutral-800 sm:p-8">
          <section>
            <h2 className="font-semibold text-ink dark:text-white">Followed categories</h2>
            <p className="mb-3 text-sm text-neutral-500">New-listing alerts fire for these first.</p>
            <Chips options={CATEGORIES.map((c) => c.slug)} selected={draft.followedCategories} onToggle={(v) => setDraft({ ...draft, followedCategories: toggle(draft.followedCategories, v) as CategorySlug[] })} labelOf={(v) => CATEGORIES.find((c) => c.slug === v)?.label ?? v} />
          </section>
          <section>
            <h2 className="mb-3 font-semibold text-ink dark:text-white">Preferred ecosystems</h2>
            <Chips options={ECOSYSTEMS} selected={draft.ecosystems} onToggle={(v) => setDraft({ ...draft, ecosystems: toggle(draft.ecosystems, v) })} />
          </section>
          <section>
            <h2 className="mb-3 font-semibold text-ink dark:text-white">Skills</h2>
            <Chips options={SKILLS} selected={draft.skills} onToggle={(v) => setDraft({ ...draft, skills: toggle(draft.skills, v) })} />
          </section>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Country"><Input value={draft.country} onChange={(e) => setDraft({ ...draft, country: e.target.value })} placeholder="e.g. India (blank = worldwide)" /></Field>
            <Field label="Experience level">
              <Select value={draft.experienceLevel} onChange={(e) => setDraft({ ...draft, experienceLevel: e.target.value as ExperienceLevel })}>
                <option value="any">Any level</option><option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option>
              </Select>
            </Field>
          </div>
          <Switch label="Remote only" desc="Prioritise remote opportunities in your feed." checked={draft.remoteOnly} onChange={(v) => setDraft({ ...draft, remoteOnly: v })} />

          <section className="border-t border-neutral-100 pt-4 dark:border-neutral-800">
            <h2 className="font-semibold text-ink dark:text-white">Notifications</h2>
            <Switch label="Deadline reminders" desc="For saved opportunities closing soon." checked={draft.notifications.deadlineReminders} onChange={(v) => setDraft({ ...draft, notifications: { ...draft.notifications, deadlineReminders: v } })} />
            <Switch label="New opportunity alerts" desc="When a listing you’d like appears." checked={draft.notifications.newAlerts} onChange={(v) => setDraft({ ...draft, notifications: { ...draft.notifications, newAlerts: v } })} />
            <Switch label="Followed category alerts" desc="New listings in categories you follow." checked={draft.notifications.categoryAlerts} onChange={(v) => setDraft({ ...draft, notifications: { ...draft.notifications, categoryAlerts: v } })} />
            <Switch label="Submission status updates" desc="When your submissions are approved or rejected." checked={draft.notifications.submissionUpdates} onChange={(v) => setDraft({ ...draft, notifications: { ...draft.notifications, submissionUpdates: v } })} />
            <Switch label="Weekly email digest" desc="Off by default. Only sent after explicit opt-in via a configured provider." checked={draft.notifications.emailDigest} onChange={(v) => setDraft({ ...draft, notifications: { ...draft.notifications, emailDigest: v } })} />
          </section>

          {msg && <p role="status" className="rounded-xl bg-neutral-50 px-4 py-2.5 text-sm text-neutral-700 dark:bg-neutral-500/10 dark:text-neutral-300">{msg}</p>}
          <div className="flex flex-wrap gap-3">
            <Button type="submit">Save preferences</Button>
            <Link href="/recommendations" className="inline-flex items-center rounded-full px-4 py-2.5 text-sm font-medium text-accent hover:underline">See your feed →</Link>
          </div>
        </form>
      </div>
    </AuthGate>
  );
}

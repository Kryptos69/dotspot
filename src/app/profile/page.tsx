"use client";
import Link from "next/link";
import { Bookmark, CalendarDays, ListPlus, Sparkles } from "lucide-react";
import { useStore } from "@/lib/store";
import { Button, Field, Input, Select } from "@/components/ui";
import { ECOSYSTEMS, SKILLS, cn } from "@/lib/utils";
import { useState } from "react";
import type { ExperienceLevel } from "@/lib/types";

function ChipToggle({ options, selected, onToggle }: { options: string[]; selected: string[]; onToggle: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button key={o} type="button" onClick={() => onToggle(o)} aria-pressed={selected.includes(o)}
          className={cn("rounded-full border px-3 py-1.5 text-xs font-medium transition", selected.includes(o) ? "border-accent bg-accent text-white" : "border-neutral-300 text-neutral-600 hover:border-accent dark:border-neutral-700 dark:text-neutral-300")}>
          {o}
        </button>
      ))}
    </div>
  );
}

export default function ProfilePage() {
  const { user, saved, submissions, updateUser, prefs, setPrefs } = useStore();
  const [msg, setMsg] = useState("");
  const toggleIn = (arr: string[], v: string) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  const profileUser = user ?? { id: "guest", name: "Guest Builder", email: "Saved on this device only", role: "user" as const, skills: [] as string[], ecosystems: [] as string[], experienceLevel: "any" as const, remoteOnly: false };

  return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <header className="flex flex-wrap items-center gap-4">
          <span className="grid h-16 w-16 place-items-center rounded-2xl bg-accent text-2xl font-bold text-white">{profileUser.name.slice(0, 1).toUpperCase()}</span>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-ink dark:text-white">{profileUser.name}</h1>
            <p className="text-sm text-neutral-500">{profileUser.email} · {profileUser.role === "admin" ? "Administrator" : "Builder"}</p>
          </div>
        </header>

        <div className="mt-8 grid grid-cols-3 gap-4">
          {[
            { href: "/saved", label: "Saved", value: saved.length, icon: Bookmark },
            { href: "/my-submissions", label: "Submissions", value: submissions.length, icon: ListPlus },
            { href: "/calendar", label: "Calendar", value: saved.length, icon: CalendarDays },
          ].map((s) => (
            <Link key={s.label} href={s.href} className="rounded-2xl border border-neutral-200 p-4 transition hover:border-accent dark:border-neutral-800">
              <s.icon size={18} className="text-accent" />
              <p className="mt-2 text-2xl font-bold text-ink dark:text-white">{s.value}</p>
              <p className="text-xs text-neutral-400">{s.label}</p>
            </Link>
          ))}
        </div>

        <form
          onSubmit={(e) => { e.preventDefault(); setMsg("Profile saved. Your “For you” feed now uses these preferences."); }}
          className="mt-8 space-y-7 rounded-3xl border border-neutral-200 p-6 dark:border-neutral-800 sm:p-8"
        >
          <h2 className="text-lg font-semibold text-ink dark:text-white">Builder profile</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Display name"><Input value={profileUser.name} onChange={(e) => updateUser({ name: e.target.value })} /></Field>
            <Field label="Country"><Input value={profileUser.country || ""} onChange={(e) => updateUser({ country: e.target.value })} placeholder="e.g. India" /></Field>
          </div>
          <Field label="Experience level">
            <Select value={profileUser.experienceLevel} onChange={(e) => updateUser({ experienceLevel: e.target.value as ExperienceLevel })}>
              <option value="any">Any level</option><option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option>
            </Select>
          </Field>
          <div>
            <p className="mb-2 text-sm font-medium text-ink dark:text-white">Preferred ecosystems</p>
            <ChipToggle options={ECOSYSTEMS} selected={profileUser.ecosystems} onToggle={(v) => updateUser({ ecosystems: toggleIn(profileUser.ecosystems, v) })} />
          </div>
          <div>
            <p className="mb-2 text-sm font-medium text-ink dark:text-white">Skills</p>
            <ChipToggle options={SKILLS} selected={profileUser.skills} onToggle={(v) => updateUser({ skills: toggleIn(profileUser.skills, v) })} />
          </div>
          <label className="flex items-center justify-between gap-4 rounded-2xl bg-neutral-50 px-4 py-3 text-sm dark:bg-neutral-800/60">
            <span><strong className="block text-ink dark:text-white">Remote only</strong><span className="text-xs text-neutral-500">Recommendations prioritise remote opportunities.</span></span>
            <input type="checkbox" checked={profileUser.remoteOnly} onChange={(e) => updateUser({ remoteOnly: e.target.checked })} className="h-5 w-5 accent-[#111111]" aria-label="Remote only" />
          </label>
          {msg && <p role="status" className="rounded-xl bg-neutral-50 px-4 py-2.5 text-sm text-neutral-700 dark:bg-neutral-500/10 dark:text-neutral-300">{msg}</p>}
          <div className="flex flex-wrap gap-3">
            <Button type="submit">Save profile</Button>
            <Button type="button" variant="secondary" onClick={() => { setPrefs({ ...prefs, ecosystems: profileUser.ecosystems, skills: profileUser.skills, country: profileUser.country || "", remoteOnly: profileUser.remoteOnly, experienceLevel: profileUser.experienceLevel }); setMsg("Preferences synced to your discovery feed."); }}>Sync to preferences</Button>
            <Link href="/recommendations" className="inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-medium text-accent hover:underline"><Sparkles size={15} /> View “For you” feed</Link>
          </div>
        </form>
      </div>
  );
}

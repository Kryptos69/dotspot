"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { Button, Field, Input, Select } from "@/components/ui";

export default function AdminSettingsPage() {
  const { demoMode, supabaseConfigured } = useStore();
  const [siteName, setSiteName] = useState("Dotspot");
  const [contactEmail, setContactEmail] = useState("hello@dotspot.example");
  const [moderation, setModeration] = useState("required");
  const [msg, setMsg] = useState("");
  return (
    <div className="max-w-2xl">
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200" role="status">
        Platform settings that affect the database (brand, moderation policy) are stored in Supabase (<code className="underline">platform_settings</code>) in production. The form below previews the workflow in {demoMode ? "demo mode (local only)" : "live mode"}.
      </div>
      <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-2xl border border-neutral-200 p-4 dark:border-neutral-800"><dt className="text-neutral-400">Supabase configured</dt><dd className="mt-1 font-semibold text-ink dark:text-white">{supabaseConfigured ? "Yes" : "No — demo dataset"}</dd></div>
        <div className="rounded-2xl border border-neutral-200 p-4 dark:border-neutral-800"><dt className="text-neutral-400">Cron secret set</dt><dd className="mt-1 font-semibold text-ink dark:text-white">Managed via env var (never shown)</dd></div>
      </dl>
      <form onSubmit={(e) => { e.preventDefault(); setMsg("Settings saved to this browser in demo mode. In production, persist to platform_settings with an admin-role write."); }} className="mt-6 space-y-5 rounded-2xl border border-neutral-200 p-6 dark:border-neutral-800">
        <Field label="Platform name"><Input value={siteName} onChange={(e) => setSiteName(e.target.value)} /></Field>
        <Field label="Public contact email"><Input type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} /></Field>
        <Field label="Community submissions" hint="Premium trust requires review before publishing.">
          <Select value={moderation} onChange={(e) => setModeration(e.target.value)}>
            <option value="required">Require moderation (recommended)</option>
            <option value="trusted">Auto-publish trusted contributors only</option>
          </Select>
        </Field>
        {msg && <p role="status" className="rounded-xl bg-emerald-50 px-4 py-2.5 text-sm text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">{msg}</p>}
        <Button type="submit">Save settings</Button>
      </form>
      <p className="mt-4 text-xs leading-relaxed text-neutral-400">Environment variables (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, CRON_SECRET) are managed in Vercel → Settings → Environment Variables and are never editable from the browser.</p>
    </div>
  );
}

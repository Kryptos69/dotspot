"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { useStore } from "@/lib/store";
import { CATEGORIES } from "@/lib/categories";
import { Button, Field, Input, Select } from "@/components/ui";
import { ECOSYSTEMS, SKILLS, cn } from "@/lib/utils";
import type { Submission } from "@/lib/types";

const schema = z.object({
  title: z.string().min(8, "Give a clear, specific title (min 8 characters)"),
  organisation: z.string().min(2, "Organisation is required"),
  category: z.string().min(1, "Choose a category"),
  description: z.string().min(40, "Please write at least 40 characters — what, who for, and how to apply"),
  sourceUrl: z.string().url("Enter the official source URL"),
  applicationUrl: z.string().url("Enter the official application URL"),
  deadline: z.string().min(1, "Add a deadline or pick a date you verified"),
  reward: z.string().max(120).optional(),
  locationType: z.enum(["remote", "onsite", "hybrid"]),
  country: z.string().min(2, "Country or “Worldwide”"),
});
type Values = z.infer<typeof schema>;

export default function SubmitPage() {
  const router = useRouter();
  const { user, addSubmission, pushNotification } = useStore();
  const [ecosystems, setEcosystems] = useState<string[]>(["Ethereum"]);
  const [skills, setSkills] = useState<string[]>([]);
  const [done, setDone] = useState<Submission | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { category: "hackathons", locationType: "remote", country: "Worldwide" } });
  const toggle = (arr: string[], v: string) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  const onSubmit = (v: Values) => {
    const submission: Submission = {
      id: `sub_${Date.now()}`, title: v.title, organisation: v.organisation,
      category: v.category as Submission["category"], description: v.description,
      sourceUrl: v.sourceUrl, applicationUrl: v.applicationUrl, deadline: v.deadline,
      reward: v.reward, ecosystems, skills, locationType: v.locationType, country: v.country,
      status: "pending", submittedBy: user?.email || "guest", submittedAt: new Date().toISOString(),
    };
    addSubmission(submission);
    // Persist server-side when Supabase is configured (validated + rate-limited there);
    // failures are silent here because the local copy above keeps the demo flow working.
    fetch("/api/submissions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(submission) }).catch(() => {});
    pushNotification({ title: "Submission received", body: `“${v.title}” is in the moderation queue.`, kind: "submission", href: "/my-submissions" });
    setDone(submission);
  };

  if (done) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <CheckCircle2 size={44} className="mx-auto text-neutral-600" />
        <h1 className="mt-4 text-2xl font-bold text-ink dark:text-white">Submission received</h1>
        <p className="mt-2 text-sm leading-relaxed text-neutral-500">“<strong className="text-ink dark:text-white">{done.title}</strong>” is in the moderation queue. We check the official source, link and deadline before publishing — unreviewed submissions never go live automatically.</p>
        <div className="mt-6 flex justify-center gap-3">
          {user ? <Button onClick={() => router.push("/my-submissions")}>Track my submissions</Button> : <Link href="/login"><Button>Sign in to track it</Button></Link>}
          <Button variant="secondary" onClick={() => setDone(null)}>Submit another</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-ink dark:text-white sm:text-4xl">Submit an opportunity</h1>
      <p className="mt-2 max-w-2xl text-neutral-500 dark:text-neutral-400">Found a hackathon, grant, bounty or role we’re missing? Send it for review. Official links only — we verify every submission before it publishes.</p>
      <p className="mt-3 flex items-center gap-1.5 text-xs text-neutral-400"><ShieldCheck size={14} /> No wallet details, ever. Spam and referral links are rejected.</p>
      {!user && <p className="mt-4 rounded-xl bg-neutral-50 px-4 py-3 text-sm text-neutral-500 dark:bg-neutral-900">You can submit as a guest, but <Link href="/login" className="font-medium text-accent">signing in</Link> lets you track status and get notified of the decision.</p>}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5 rounded-3xl border border-neutral-200 p-6 dark:border-neutral-800 sm:p-8" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Opportunity title" error={errors.title?.message}><Input placeholder="e.g. Spring Builder Hackathon 2026" {...register("title")} /></Field>
          <Field label="Organisation" error={errors.organisation?.message}><Input placeholder="e.g. ETHGlobal" {...register("organisation")} /></Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Category" error={errors.category?.message}>
            <Select {...register("category")}>{CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.label}</option>)}</Select>
          </Field>
          <Field label="Location type" error={errors.locationType?.message}>
            <Select {...register("locationType")}><option value="remote">Remote</option><option value="onsite">On-site</option><option value="hybrid">Hybrid</option></Select>
          </Field>
          <Field label="Country eligibility" error={errors.country?.message} hint='Use “Worldwide” if open to everyone'><Input placeholder="Worldwide" {...register("country")} /></Field>
        </div>
        <Field label="Description" error={errors.description?.message} hint="What it is, who it’s for, prize/funding basics and how to apply.">
          <textarea rows={5} placeholder="Describe the opportunity…" {...register("description")} className="w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 dark:border-neutral-700 dark:bg-neutral-900" />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Official source URL" error={errors.sourceUrl?.message}><Input type="url" placeholder="https://…" {...register("sourceUrl")} /></Field>
          <Field label="Application URL" error={errors.applicationUrl?.message}><Input type="url" placeholder="https://…" {...register("applicationUrl")} /></Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Application deadline" error={errors.deadline?.message}><Input type="date" {...register("deadline")} /></Field>
          <Field label="Reward (optional)" error={errors.reward?.message} hint="Exactly as stated officially — never estimate."><Input placeholder="e.g. $50,000 prize pool" {...register("reward")} /></Field>
        </div>
        <div>
          <p className="mb-2 text-sm font-medium text-ink dark:text-white">Ecosystems</p>
          <div className="flex flex-wrap gap-2">{ECOSYSTEMS.map((e) => (
            <button key={e} type="button" onClick={() => setEcosystems(toggle(ecosystems, e))} aria-pressed={ecosystems.includes(e)} className={cn("rounded-full border px-3 py-1.5 text-xs font-medium", ecosystems.includes(e) ? "border-accent bg-accent text-white" : "border-neutral-300 text-neutral-600 dark:border-neutral-700 dark:text-neutral-300")}>{e}</button>
          ))}</div>
        </div>
        <div>
          <p className="mb-2 text-sm font-medium text-ink dark:text-white">Required skills (optional)</p>
          <div className="flex flex-wrap gap-2">{SKILLS.map((s) => (
            <button key={s} type="button" onClick={() => setSkills(toggle(skills, s))} aria-pressed={skills.includes(s)} className={cn("rounded-full border px-3 py-1.5 text-xs font-medium", skills.includes(s) ? "border-accent bg-accent text-white" : "border-neutral-300 text-neutral-600 dark:border-neutral-700 dark:text-neutral-300")}>{s}</button>
          ))}</div>
        </div>
        <Button type="submit" disabled={isSubmitting} className="w-full py-3 sm:w-auto">{isSubmitting ? "Submitting…" : "Submit for moderation"}</Button>
      </form>
    </div>
  );
}

"use client";
import { useState } from "react";
import { MailCheck } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button, Field, Input, Select } from "@/components/ui";

const schema = z.object({
  name: z.string().min(2, "Please enter your name"),
  email: z.string().email("Enter a valid email"),
  topic: z.string().min(1),
  message: z.string().min(20, "Please add a little more detail (min 20 characters)"),
});
type Values = z.infer<typeof schema>;

export default function ContactPage() {
  const [sent, setSent] = useState<Values | null>(null);
  const { register, handleSubmit, formState: { errors } } = useForm<Values>({ resolver: zodResolver(schema) });

  if (sent) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <MailCheck size={44} className="mx-auto text-emerald-600" />
        <h1 className="mt-4 text-2xl font-bold text-ink dark:text-white">Message received</h1>
        <p className="mt-2 text-sm text-neutral-500">Thanks, {sent.name.split(" ")[0]} — we’ll reply to <strong className="text-ink dark:text-white">{sent.email}</strong> within a couple of business days. For urgent scam reports, please also use the “Report an issue” action on the listing itself.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-ink dark:text-white sm:text-4xl">Contact us</h1>
      <p className="mt-2 text-neutral-500">Questions, corrections, source partnerships — or a listing that looks wrong? We read everything.</p>
      <form onSubmit={handleSubmit((v) => setSent(v))} className="mt-8 space-y-5 rounded-3xl border border-neutral-200 p-6 dark:border-neutral-800 sm:p-8" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name" error={errors.name?.message}><Input placeholder="Your name" {...register("name")} /></Field>
          <Field label="Email" error={errors.email?.message}><Input type="email" placeholder="you@example.com" {...register("email")} /></Field>
        </div>
        <Field label="Topic" error={errors.topic?.message}>
          <Select {...register("topic")} defaultValue="general">
            <option value="general">General question</option>
            <option value="correction">Listing correction</option>
            <option value="scam">Report a suspicious listing</option>
            <option value="source">Add your programme as a source</option>
            <option value="partnership">Partnership</option>
          </Select>
        </Field>
        <Field label="Message" error={errors.message?.message}>
          <textarea rows={6} placeholder="How can we help?" {...register("message")} className="w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 dark:border-neutral-700 dark:bg-neutral-900" />
        </Field>
        <Button type="submit" className="w-full py-3 sm:w-auto">Send message</Button>
        <p className="text-xs text-neutral-400">We reply from the address you provide. We never sell contact details or add you to marketing lists.</p>
      </form>
    </div>
  );
}

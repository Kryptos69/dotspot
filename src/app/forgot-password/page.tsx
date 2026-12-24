"use client";
import { useState } from "react";
import Link from "next/link";
import { MailCheck } from "lucide-react";
import { useStore } from "@/lib/store";
import { createSupabaseBrowser } from "@/lib/supabase";
import { Button, Field, Input } from "@/components/ui";

export default function ForgotPasswordPage() {
  const { demoMode } = useStore();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sent" | "error">("idle");
  const [msg, setMsg] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const sb = createSupabaseBrowser();
    if (sb) {
      const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/login` });
      if (error) { setState("error"); setMsg(error.message); return; }
    } else if (!email.includes("@")) { setState("error"); setMsg("Enter a valid email address."); return; }
    setState("sent");
  };

  return (
    <div className="mx-auto max-w-md px-4 py-20">
      <div className="rounded-3xl border border-neutral-200 bg-white p-7 shadow-card dark:border-neutral-800 dark:bg-neutral-900 sm:p-8">
        <h1 className="text-2xl font-bold tracking-tight text-ink dark:text-white">Reset your password</h1>
        <p className="mt-1.5 text-sm text-neutral-500">We’ll email you a secure reset link{demoMode ? " (in demo mode this is simulated locally)" : ""}.</p>
        {state === "sent" ? (
          <div className="mt-6 flex items-start gap-3 rounded-2xl bg-neutral-50 px-4 py-3.5 text-sm text-neutral-700 dark:bg-neutral-500/10 dark:text-neutral-300" role="status">
            <MailCheck size={18} className="mt-0.5 shrink-0" />
            <span>If an account exists for <strong>{email}</strong>, a reset link is on its way. <Link href="/login" className="font-semibold underline">Back to sign in →</Link></span>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-4">
            <Field label="Email"><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" required /></Field>
            {state === "error" && <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">{msg}</p>}
            <Button type="submit" className="w-full py-3">Send reset link</Button>
          </form>
        )}
      </div>
    </div>
  );
}

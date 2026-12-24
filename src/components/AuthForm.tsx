"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Chrome, ShieldCheck } from "lucide-react";
import { useStore } from "@/lib/store";
import { createSupabaseBrowser } from "@/lib/supabase";
import { Button, Field, Input } from "./ui";

const schema = z.object({
  name: z.string().min(2, "Please enter your name").optional(),
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Use at least 6 characters"),
});
type Values = z.infer<typeof schema>;

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const { login, loginDemo, demoMode } = useStore();
  const [serverError, setServerError] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(schema) });

  const onSubmit = async (v: Values) => {
    setServerError("");
    const res = await login(v.email, v.password, v.name);
    if (!res.ok) { setServerError(res.error || "Could not sign in."); return; }
    router.push("/profile");
  };

  const google = async () => {
    const sb = createSupabaseBrowser();
    if (sb) { await sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${window.location.origin}/profile` } }); return; }
    setServerError("Google sign-in needs Supabase to be configured (see README). Use the demo button below instead.");
  };

  return (
    <div className="w-full max-w-md">
      <div className="rounded-3xl border border-neutral-200 bg-white p-7 shadow-card dark:border-neutral-800 dark:bg-neutral-900 sm:p-8">
        <h1 className="text-2xl font-bold tracking-tight text-ink dark:text-white">{mode === "login" ? "Welcome back" : "Create your account"}</h1>
        <p className="mt-1.5 text-sm text-neutral-500 dark:text-neutral-400">
          {mode === "login" ? "Sign in to save opportunities, follow categories and get deadline reminders." : "Free forever for builders. Save, track deadlines and submit opportunities."}
        </p>

        <button onClick={google} className="mt-6 flex w-full items-center justify-center gap-2 rounded-full border border-neutral-300 py-2.5 text-sm font-medium text-ink hover:bg-neutral-50 dark:border-neutral-700 dark:text-white dark:hover:bg-neutral-800">
          <Chrome size={16} /> Continue with Google
        </button>

        <div className="my-5 flex items-center gap-3 text-xs text-neutral-400"><span className="h-px flex-1 bg-neutral-200 dark:bg-neutral-800" /> or with email <span className="h-px flex-1 bg-neutral-200 dark:bg-neutral-800" /></div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {mode === "signup" && (
            <Field label="Full name" error={errors.name?.message}><Input placeholder="Ada Lovelace" autoComplete="name" {...register("name")} /></Field>
          )}
          <Field label="Email" error={errors.email?.message}><Input type="email" placeholder="you@example.com" autoComplete="email" {...register("email")} /></Field>
          <Field label="Password" error={errors.password?.message}><Input type="password" placeholder="••••••••" autoComplete={mode === "login" ? "current-password" : "new-password"} {...register("password")} /></Field>
          {serverError && <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">{serverError}</p>}
          <Button type="submit" disabled={isSubmitting} className="w-full py-3">{isSubmitting ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}</Button>
        </form>

        <div className="mt-4 flex items-center justify-between text-sm">
          {mode === "login" ? (
            <>
              <Link href="/forgot-password" className="font-medium text-accent hover:underline dark:text-neutral-400">Forgot password?</Link>
              <span className="text-neutral-500">New here? <Link href="/signup" className="font-medium text-accent hover:underline dark:text-neutral-400">Sign up</Link></span>
            </>
          ) : (
            <span className="text-neutral-500">Already have an account? <Link href="/login" className="font-medium text-accent hover:underline dark:text-neutral-400">Sign in</Link></span>
          )}
        </div>

        {demoMode && (
          <div className="mt-6 rounded-2xl bg-neutral-50 p-4 dark:bg-neutral-800/60">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-neutral-600 dark:text-neutral-300"><ShieldCheck size={13} /> Try the demo (no Supabase configured)</p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <button onClick={() => { loginDemo(false); router.push("/profile"); }} className="rounded-full border border-neutral-300 bg-white px-3.5 py-1.5 text-xs font-medium text-ink hover:border-accent dark:border-neutral-700 dark:bg-neutral-900 dark:text-white">Continue as demo builder</button>
              <button onClick={() => { loginDemo(true); router.push("/admin"); }} className="rounded-full border border-neutral-300 bg-white px-3.5 py-1.5 text-xs font-medium text-ink hover:border-accent dark:border-neutral-700 dark:bg-neutral-900 dark:text-white">Continue as demo admin</button>
            </div>
          </div>
        )}
      </div>
      <p className="mt-4 text-center text-xs text-neutral-400">Browsing never requires an account. We never collect wallet keys or seed phrases.</p>
    </div>
  );
}

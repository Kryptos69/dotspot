"use client";
import Link from "next/link";
import { Lock } from "lucide-react";
import type { ReactNode } from "react";
import { useStore } from "@/lib/store";
import { Button } from "./ui";

/** Client gate for account pages in demo mode. With Supabase configured the same pages are additionally protected by RLS. */
export function AuthGate({ children, title = "Sign in to continue" }: { children?: ReactNode; title?: string }) {
  const { user } = useStore();
  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-neutral-100 text-neutral-500 dark:bg-neutral-800"><Lock size={24} /></span>
        <h1 className="mt-5 text-2xl font-bold tracking-tight text-ink dark:text-white">{title}</h1>
        <p className="mt-2 text-sm text-neutral-500">This page is personal to your account. Browsing, searching and applying never require sign-in.</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/login"><Button>Sign in</Button></Link>
          <Link href="/signup"><Button variant="secondary">Create account</Button></Link>
        </div>
      </div>
    );
  }
  return <>{children}</>;
}

import type { Metadata } from "next";
import { AuthForm } from "@/components/AuthForm";
export const metadata: Metadata = { title: "Create account" };
export default function SignupPage() {
  return <div className="mx-auto flex max-w-7xl justify-center px-4 py-14 sm:px-6"><AuthForm mode="signup" /></div>;
}

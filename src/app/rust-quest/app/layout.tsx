import { AppShell } from "@/components/rust-quest/AppShell";

export default function RustQuestAppLayout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}

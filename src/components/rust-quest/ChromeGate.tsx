"use client";
import { usePathname } from "next/navigation";

/** Dotspot chrome renders everywhere except inside the Rust Quest app. */
export function ChromeGate({
  children,
  header,
  footer,
}: {
  children: React.ReactNode;
  header: React.ReactNode;
  footer: React.ReactNode;
}) {
  const pathname = usePathname() ?? "";
  if (pathname.startsWith("/rust-quest")) return <>{children}</>;
  return (
    <>
      {header}
      <main id="main" className="pb-20 lg:pb-0">
        {children}
      </main>
      {footer}
    </>
  );
}

import Link from "next/link";

/** Dotspot mark: a bold ring (the “spot”) with a satellite dot — drawn in currentColor. */
export function LogoMark({ size = 30, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden>
      <circle cx="48" cy="14" r="7.5" fill="currentColor" />
      <circle cx="27" cy="39" r="13" stroke="currentColor" strokeWidth="10" />
    </svg>
  );
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2 text-ink dark:text-white" aria-label="Dotspot home">
      <LogoMark size={29} />
      {!compact && <span className="text-[17px] font-semibold tracking-[-0.02em]">Dotspot</span>}
    </Link>
  );
}

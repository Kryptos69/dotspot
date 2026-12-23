import Link from "next/link";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="Dotspot home">
      <span className="relative grid h-9 w-9 place-items-center rounded-[10px] bg-ink dark:bg-white" aria-hidden>
        {/* Geometric mark: one strong dot, one supporting dot-row — "spot" + constellation */}
        <span className="absolute left-[9px] top-[9px] h-2 w-2 rounded-full bg-white dark:bg-ink" />
        <span className="absolute bottom-[9px] right-[9px] h-1.5 w-1.5 rounded-full bg-accent" />
        <span className="absolute bottom-[9px] left-[9px] h-1 w-1 rounded-full bg-white/60 dark:bg-ink/40" />
      </span>
      {!compact && <span className="text-lg font-semibold tracking-tight text-ink dark:text-white">Dotspot</span>}
    </Link>
  );
}

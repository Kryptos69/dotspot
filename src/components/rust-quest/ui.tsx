import type { ReactNode } from "react";

export function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-rq-muted">{children}</p>
  );
}

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "accent" | "ok" }) {
  const tones = {
    neutral: "border-rq-border text-rq-secondary",
    accent: "border-rq-accent/40 text-rq-accent",
    ok: "border-rq-ok/40 text-rq-ok",
  } as const;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-[11px] leading-5 ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function ProgressBar({ value, className = "" }: { value: number; className?: string }) {
  return (
    <div className={`h-1 w-full overflow-hidden rounded-full bg-rq-border/70 ${className}`} role="progressbar" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full rounded-full bg-rq-accent transition-[width] duration-500" style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  );
}

export function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="px-5 py-4">
      <p className="text-[20px] font-medium leading-6 tracking-[-0.02em] text-rq-text">{value}</p>
      <p className="mt-1 text-[12px] leading-4 text-rq-secondary">{label}</p>
      {hint && <p className="mt-0.5 font-mono text-[11px] text-rq-muted">{hint}</p>}
    </div>
  );
}

const btnBase =
  "inline-flex h-8 items-center justify-center gap-1.5 rounded-lg px-3 text-[13px] font-medium leading-none transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rq-accent/60 disabled:cursor-not-allowed disabled:opacity-50";

export function PrimaryButton({ children, className = "", ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button {...props} className={`${btnBase} bg-rq-text text-rq-bg hover:bg-white ${className}`}>
      {children}
    </button>
  );
}

export function AccentButton({ children, className = "", ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button {...props} className={`${btnBase} bg-rq-accent text-white hover:bg-[#8B74F2] ${className}`}>
      {children}
    </button>
  );
}

export function GhostButton({ children, className = "", ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button {...props} className={`${btnBase} border border-rq-border bg-rq-elevated text-rq-text hover:border-rq-muted/50 hover:bg-rq-hover ${className}`}>
      {children}
    </button>
  );
}

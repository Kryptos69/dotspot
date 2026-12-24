import { Github, MessagesSquare, Send } from "lucide-react";
import { cn } from "@/lib/utils";

export const SOCIAL_LINKS = {
  x: "https://x.com/dotsetxyz",
  telegram: "https://t.me/dotset_xyz",
  discord: "https://discord.gg/kEnE36xjK",
  github: "https://github.com/Kryptos69/dotspot",
} as const;

export function XIcon({ size = 16, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

const ITEMS = [
  { label: "Dotspot on X", short: "X", href: SOCIAL_LINKS.x, render: (s: number) => <XIcon size={s} /> },
  { label: "Dotspot on Telegram", short: "Telegram", href: SOCIAL_LINKS.telegram, render: (s: number) => <Send size={s} /> },
  { label: "Dotspot on Discord", short: "Discord", href: SOCIAL_LINKS.discord, render: (s: number) => <MessagesSquare size={s} /> },
  { label: "Dotspot on GitHub", short: "GitHub", href: SOCIAL_LINKS.github, render: (s: number) => <Github size={s} /> },
];

/** Icon-only social buttons (footer, header). */
export function SocialRow({ className, dark = false }: { className?: string; dark?: boolean }) {
  return (
    <div className={cn("flex gap-2", className)}>
      {ITEMS.map((i) => (
        <a key={i.label} href={i.href} target="_blank" rel="noopener noreferrer" aria-label={i.label}
          className={cn("grid h-9 w-9 place-items-center rounded-full border transition hover:-translate-y-0.5",
            dark ? "border-white/15 bg-white/5 text-neutral-300 hover:border-white hover:text-white" : "border-neutral-300 text-neutral-600 hover:border-accent hover:text-accent dark:border-neutral-700 dark:text-neutral-300 dark:hover:text-white")}>
          {i.render(15)}
        </a>
      ))}
    </div>
  );
}

/** Labelled pills for hero / community sections (dark surfaces). */
export function SocialPills({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-center justify-center gap-2.5", className)}>
      {ITEMS.slice(0, 3).map((i) => (
        <a key={i.label} href={i.href} target="_blank" rel="noopener noreferrer" aria-label={i.label}
          className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-white backdrop-blur transition hover:-translate-y-0.5 hover:border-white/60 hover:bg-white/10 hover:text-white">
          {i.render(15)} {i.short}
        </a>
      ))}
    </div>
  );
}

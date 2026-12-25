import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }
export function slugify(s: string) {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 80);
}
export function formatReward(o: { rewardMin?: number; rewardMax?: number; rewardCurrency?: string; rewardLabel?: string }): string | null {
  if (o.rewardLabel) return o.rewardLabel;
  if (!o.rewardMin && !o.rewardMax) return null;
  const cur = o.rewardCurrency || "USD";
  const fmt = (n: number) => n.toLocaleString("en-US");
  if (o.rewardMin && o.rewardMax && o.rewardMin !== o.rewardMax) return `${cur} ${fmt(o.rewardMin)}–${fmt(o.rewardMax)}`;
  return `${cur} ${fmt(o.rewardMax ?? o.rewardMin!)}`;
}
export const ECOSYSTEMS = ["Ethereum", "Solana", "Polygon", "Arbitrum", "Base", "Optimism", "Avalanche", "NEAR", "Bitcoin", "Stellar", "Sui", "Aptos", "Cross-chain"];
export const SKILLS = ["Solidity", "Rust", "Smart contracts", "Frontend", "Backend", "Software Engineering", "Full-stack", "DevOps", "Security", "Design", "Content", "Research", "Data", "Data Engineering", "AI / ML", "Mobile", "ZK / Cryptography"];

import type { Opportunity } from "./types";
import { deadlineStatus } from "./deadlines";

export type SortKey = "newest" | "deadline" | "reward" | "relevance";

export interface FilterState {
  q: string;
  category: string; // slug or "all"
  ecosystem: string;
  country: string;
  locationType: string; // remote | onsite | hybrid | all
  experience: string;
  status: string; // open | closing-3-days | closing-soon | upcoming | closed | all
  beginnerOnly: boolean;
  paidOnly: boolean;
  remoteWorldwide: boolean;
  closingWithinDays: number | null; // 3 | 7
  onlyNew: boolean;
  onlyUpcoming: boolean;
  minReward: number | null;
  skill: string;
  sort: SortKey;
}

export const EMPTY_FILTERS: FilterState = {
  q: "", category: "all", ecosystem: "all", country: "all", locationType: "all",
  experience: "all", status: "all", beginnerOnly: false, paidOnly: false,
  remoteWorldwide: false, closingWithinDays: null, onlyNew: false, onlyUpcoming: false,
  minReward: null, skill: "all", sort: "newest",
};

function haystack(o: Opportunity) {
  return [o.title, o.organisation, o.description, o.category, ...o.ecosystems, ...o.skills, o.sourceName]
    .join(" ").toLowerCase();
}

export function applyFilters(list: Opportunity[], f: FilterState): Opportunity[] {
  const now = Date.now();
  const terms = f.q.toLowerCase().split(/\s+/).filter(Boolean);
  let out = list.filter((o) => {
    const status = deadlineStatus(o);
    if (f.category !== "all" && o.category !== f.category) return false;
    if (f.ecosystem !== "all" && !o.ecosystems.includes(f.ecosystem) && !o.ecosystems.includes("Cross-chain")) return false;
    if (f.country !== "all" && !o.countries.includes(f.country) && !o.countries.includes("Worldwide")) return false;
    if (f.locationType !== "all" && o.locationType !== f.locationType) return false;
    if (f.experience !== "all" && o.experienceLevel !== f.experience && o.experienceLevel !== "any") return false;
    if (f.beginnerOnly && !o.beginnerFriendly) return false;
    if (f.paidOnly && !(o.rewardMax || o.rewardMin || ["prize", "grant", " bounty", "salary", "stipend"].includes(o.rewardType))) return false;
    if (f.remoteWorldwide && !(o.locationType === "remote" && o.countries.includes("Worldwide"))) return false;
    if (f.skill !== "all" && !o.skills.includes(f.skill)) return false;
    if (f.onlyUpcoming && status !== "upcoming") return false;
    if (f.onlyNew && now - new Date(o.createdAt).getTime() > 14 * 86400000) return false;
    if (f.minReward != null && (o.rewardMax ?? o.rewardMin ?? 0) < f.minReward) return false;
    if (f.closingWithinDays != null) {
      if (!o.applicationDeadline) return false;
      const days = (new Date(o.applicationDeadline).getTime() - now) / 86400000;
      if (days < 0 || days > f.closingWithinDays) return false;
    }
    if (f.status !== "all") {
      if (f.status === "open-now") { if (!["open", "rolling"].includes(status)) return false; }
      else if (status !== f.status) return false;
    }
    if (terms.length) {
      const h = haystack(o);
      if (!terms.every((t) => h.includes(t))) return false;
    }
    return true;
  });

  switch (f.sort) {
    case "deadline":
      out.sort((a, b) => {
        const da = a.applicationDeadline ? new Date(a.applicationDeadline).getTime() : Infinity;
        const db = b.applicationDeadline ? new Date(b.applicationDeadline).getTime() : Infinity;
        return da - db;
      });
      break;
    case "reward":
      out.sort((a, b) => (b.rewardMax ?? b.rewardMin ?? 0) - (a.rewardMax ?? a.rewardMin ?? 0));
      break;
    case "relevance": {
      const score = (o: Opportunity) => {
        let s = 0;
        const h = haystack(o);
        for (const t of terms) if (h.includes(t)) s += 3;
        if (o.featured) s += 5;
        if (o.verificationStatus === "verified") s += 2;
        if (deadlineStatus(o) === "open") s += 1;
        return s;
      };
      out.sort((a, b) => score(b) - score(a));
      break;
    }
    default:
      out.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  }
  return out;
}

export function filtersToParams(f: FilterState): URLSearchParams {
  const p = new URLSearchParams();
  (Object.keys(f) as (keyof FilterState)[]).forEach((k) => {
    const v = f[k];
    if (v !== EMPTY_FILTERS[k] && v !== "" && v != null && v !== false) p.set(k, v === true ? "1" : String(v));
  });
  return p;
}

const boolParam = (sp: URLSearchParams, k: string) => sp.get(k) === "1" || sp.get(k) === "true";

export function paramsToFilters(sp: URLSearchParams): FilterState {
  const num = (k: string) => { const v = sp.get(k); return v ? Number(v) : null; };
  return {
    ...EMPTY_FILTERS,
    q: sp.get("q") || "",
    category: sp.get("category") || "all",
    ecosystem: sp.get("ecosystem") || "all",
    country: sp.get("country") || "all",
    locationType: sp.get("locationType") || "all",
    experience: sp.get("experience") || "all",
    status: sp.get("status") || "all",
    beginnerOnly: boolParam(sp, "beginnerOnly"),
    paidOnly: boolParam(sp, "paidOnly"),
    remoteWorldwide: boolParam(sp, "remoteWorldwide"),
    closingWithinDays: num("closingWithinDays"),
    onlyNew: boolParam(sp, "onlyNew"),
    onlyUpcoming: boolParam(sp, "onlyUpcoming"),
    minReward: num("minReward"),
    skill: sp.get("skill") || "all",
    sort: (sp.get("sort") as SortKey) || "newest",
  };
}

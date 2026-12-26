export type CategorySlug =
  | "hackathons" | "grants" | "bounties" | "jobs" | "internships"
  | "ambassador" | "testnets" | "quests" | "accelerators" | "events"
  | "scholarships" | "open-source" | "research" | "bug-bounties";

export interface Category {
  slug: CategorySlug;
  label: string;
  group: string;
  description: string;
  icon: string; // lucide key used by UI mapper
}

export type VerificationStatus = "verified" | "unverified" | "under_verification" | "stale";
export type LocationType = "remote" | "onsite" | "hybrid";
export type ExperienceLevel = "beginner" | "intermediate" | "advanced" | "any";

export interface Opportunity {
  id: string;
  slug: string;
  title: string;
  description: string;
  organisation: string;
  category: CategorySlug;
  sourceName: string;
  sourceUrl: string;
  applicationUrl: string;
  logoUrl?: string;
  ecosystems: string[];
  skills: string[];
  experienceLevel: ExperienceLevel;
  beginnerFriendly: boolean;
  locationType: LocationType;
  locationLabel: string;
  countries: string[]; // ["Worldwide"] = worldwide eligible
  rewardType: "prize" | "grant" | "salary" | " bounty" | "stipend" | "none" | string;
  rewardMin?: number;
  rewardMax?: number;
  rewardCurrency?: string;
  rewardLabel?: string;
  applicationStart: string; // ISO
  applicationDeadline: string | null; // ISO, null = rolling / unconfirmed
  eventStart?: string | null;
  eventEnd?: string | null;
  verificationStatus: VerificationStatus;
  lastVerifiedAt: string;
  lastSyncedAt: string;
  createdAt: string;
  featured?: boolean;
  sourceId: string;
}

export interface SourceInfo {
  id: string;
  name: string;
  homepage: string;
  feedUrl?: string;
  kind: "api" | "rss" | "web" | "manual";
  refreshHours: number;
  enabled: boolean;
  lastSuccessfulSync?: string;
  lastAttemptedSync?: string;
  discovered: number;
  updated: number;
  rejected: number;
  lastError?: string;
  syncDurationMs?: number;
}

export interface Submission {
  id: string;
  title: string;
  organisation: string;
  category: CategorySlug;
  description: string;
  sourceUrl: string;
  applicationUrl: string;
  deadline: string;
  reward?: string;
  ecosystems: string[];
  skills: string[];
  locationType: LocationType;
  country: string;
  status: "pending" | "approved" | "rejected";
  submittedBy: string;
  submittedAt: string;
  reviewerNote?: string;
}

export interface Report {
  id: string;
  opportunitySlug: string;
  opportunityTitle: string;
  type: "expired" | "incorrect" | "broken_link" | "suspicious" | "duplicate" | "other";
  detail: string;
  status: "open" | "resolved" | "dismissed";
  createdAt: string;
}

export interface AppUser {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  country?: string;
  skills: string[];
  ecosystems: string[];
  experienceLevel: ExperienceLevel;
  remoteOnly: boolean;
}

export interface UserPreferences {
  followedCategories: CategorySlug[];
  ecosystems: string[];
  skills: string[];
  country: string;
  remoteOnly: boolean;
  experienceLevel: ExperienceLevel;
  notifications: { deadlineReminders: boolean; newAlerts: boolean; categoryAlerts: boolean; submissionUpdates: boolean; emailDigest: boolean };
}

export type PipelineStage = "saved" | "applied" | "interview" | "offer";

export interface TrackerEntry {
  stage: PipelineStage;
  note: string;
  updatedAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  kind: "deadline" | "new" | "submission" | "saved" | "system";
  href?: string;
  read: boolean;
  createdAt: string;
}

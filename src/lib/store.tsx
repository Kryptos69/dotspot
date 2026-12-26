"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { AppNotification, AppUser, PipelineStage, Report, Submission, TrackerEntry, UserPreferences } from "./types";
import { isSupabaseConfigured } from "./supabase";

const LS = {
  user: "dotspot.user", prefs: "dotspot.prefs", saved: "dotspot.saved",
  submissions: "dotspot.submissions", reports: "dotspot.reports", notifications: "dotspot.notifications", theme: "dotspot.theme",
  tracker: "dotspot.tracker",
};

function load<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try { const v = localStorage.getItem(key); return v ? (JSON.parse(v) as T) : fallback; } catch { return fallback; }
}
function save(key: string, value: unknown) { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} }

const DEFAULT_PREFS: UserPreferences = {
  followedCategories: ["hackathons", "grants"], ecosystems: ["Ethereum"], skills: ["Solidity"],
  country: "", remoteOnly: false, experienceLevel: "any",
  notifications: { deadlineReminders: true, newAlerts: true, categoryAlerts: true, submissionUpdates: true, emailDigest: false },
};

const SEED_NOTIFICATIONS: AppNotification[] = [
  { id: "n1", title: "Closing soon: ETHGlobal Cannes 2026", body: "Applications close within 7 days. Review track requirements before the deadline.", kind: "deadline", href: "/opportunities/ethglobal-cannes-2026", read: false, createdAt: new Date(Date.now() - 86400000).toISOString() },
  { id: "n2", title: "New hackathon added", body: "AI Agents × Web3 Hackathon is now open for registration on DoraHacks.", kind: "new", href: "/opportunities/ai-web3-agents-hackathon", read: false, createdAt: new Date(Date.now() - 2 * 86400000).toISOString() },
  { id: "n3", title: "Saved opportunity updated", body: "Superteam Earn added new Solana bounties this week.", kind: "saved", href: "/saved", read: true, createdAt: new Date(Date.now() - 4 * 86400000).toISOString() },
];

interface StoreCtx {
  user: AppUser | null;
  demoMode: boolean;
  supabaseConfigured: boolean;
  logout: () => void;
  saved: string[];
  toggleSaved: (slug: string) => void;
  prefs: UserPreferences;
  setPrefs: (p: UserPreferences) => void;
  submissions: Submission[];
  addSubmission: (s: Submission) => void;
  updateSubmission: (id: string, patch: Partial<Submission>) => void;
  reports: Report[];
  addReport: (r: Report) => void;
  resolveReport: (id: string, status: Report["status"]) => void;
  notifications: AppNotification[];
  markRead: (id: string) => void;
  markAllRead: () => void;
  pushNotification: (n: Omit<AppNotification, "id" | "createdAt" | "read">) => void;
  updateUser: (patch: Partial<AppUser>) => void;
  tracker: Record<string, TrackerEntry>;
  setStage: (slug: string, stage: PipelineStage) => void;
  setNote: (slug: string, note: string) => void;
}

const Ctx = createContext<StoreCtx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [saved, setSaved] = useState<string[]>([]);
  const [prefs, setPrefsState] = useState<UserPreferences>(DEFAULT_PREFS);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>(SEED_NOTIFICATIONS);
  const [tracker, setTrackerState] = useState<Record<string, TrackerEntry>>({});
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setUser(load<AppUser | null>(LS.user, null));
    setSaved(load<string[]>(LS.saved, []));
    setPrefsState(load<UserPreferences>(LS.prefs, DEFAULT_PREFS));
    setSubmissions(load<Submission[]>(LS.submissions, []));
    setReports(load<Report[]>(LS.reports, []));
    setNotifications(load<AppNotification[]>(LS.notifications, SEED_NOTIFICATIONS));
    setTrackerState(load<Record<string, TrackerEntry>>(LS.tracker, {}));
    setHydrated(true);
  }, []);

  const persistUser = (u: AppUser | null) => { setUser(u); save(LS.user, u); };
  const setPrefs = useCallback((p: UserPreferences) => { setPrefsState(p); save(LS.prefs, p); }, []);
  const toggleSaved = useCallback((slug: string) => {
    setSaved((prev) => { const next = prev.includes(slug) ? prev.filter((s) => s !== slug) : [slug, ...prev]; save(LS.saved, next); return next; });
  }, []);
  const patchTracker = (slug: string, patch: Partial<TrackerEntry>) => {
    setTrackerState((prev) => {
      const cur: TrackerEntry = prev[slug] ?? { stage: "saved", note: "", updatedAt: new Date().toISOString() };
      const next = { ...prev, [slug]: { ...cur, ...patch, updatedAt: new Date().toISOString() } };
      save(LS.tracker, next);
      return next;
    });
  };
  const setStage = useCallback((slug: string, stage: PipelineStage) => patchTracker(slug, { stage }), []);
  const setNote = useCallback((slug: string, note: string) => patchTracker(slug, { note }), []);
  const addSubmission = useCallback((s: Submission) => { setSubmissions((p) => { const n = [s, ...p]; save(LS.submissions, n); return n; }); }, []);
  const updateSubmission = useCallback((id: string, patch: Partial<Submission>) => { setSubmissions((p) => { const n = p.map((s) => (s.id === id ? { ...s, ...patch } : s)); save(LS.submissions, n); return n; }); }, []);
  const addReport = useCallback((r: Report) => { setReports((p) => { const n = [r, ...p]; save(LS.reports, n); return n; }); }, []);
  const resolveReport = useCallback((id: string, status: Report["status"]) => { setReports((p) => { const n = p.map((r) => (r.id === id ? { ...r, status } : r)); save(LS.reports, n); return n; }); }, []);
  const markRead = useCallback((id: string) => { setNotifications((p) => { const n = p.map((x) => (x.id === id ? { ...x, read: true } : x)); save(LS.notifications, n); return n; }); }, []);
  const markAllRead = useCallback(() => { setNotifications((p) => { const n = p.map((x) => ({ ...x, read: true })); save(LS.notifications, n); return n; }); }, []);
  const pushNotification = useCallback((n: Omit<AppNotification, "id" | "createdAt" | "read">) => {
    setNotifications((p) => { const next = [{ ...n, id: `n_${Date.now()}`, createdAt: new Date().toISOString(), read: false }, ...p]; save(LS.notifications, next); return next; });
  }, []);
  const updateUser = useCallback((patch: Partial<AppUser>) => {
    setUser((u) => {
      // Guest-first: editing the profile creates a local guest profile on this device.
      const base: AppUser = u ?? { id: "guest", name: "Guest Builder", email: "Saved on this device only", role: "user", skills: [], ecosystems: [], experienceLevel: "any", remoteOnly: false };
      const n = { ...base, ...patch };
      save(LS.user, n);
      return n;
    });
  }, []);

  // No sign-in feature: profile is a local guest profile on this device.
  // "Sign out" just clears that local profile.
  const logout = useCallback(() => {
    persistUser(null);
  }, []);

  const value: StoreCtx = useMemo(() => ({
    user, demoMode: !isSupabaseConfigured, supabaseConfigured: isSupabaseConfigured,
    logout, saved, toggleSaved, prefs, setPrefs,
    submissions, addSubmission, updateSubmission, reports, addReport, resolveReport,
    notifications, markRead, markAllRead, pushNotification, updateUser,
    tracker, setStage, setNote,
  }), [user, saved, prefs, submissions, reports, notifications, logout, toggleSaved, setPrefs, addSubmission, updateSubmission, addReport, resolveReport, markRead, markAllRead, pushNotification, updateUser, tracker, setStage, setNote]);

  // Always provide context (even before hydration) so SSR-prerendered pages
  // can call useStore(); localStorage-backed state fills in after mount.
  void hydrated;
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}

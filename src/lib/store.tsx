"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { AppNotification, AppUser, Report, Submission, UserPreferences } from "./types";
import { isSupabaseConfigured, createSupabaseBrowser } from "./supabase";

const LS = {
  user: "dotspot.user", prefs: "dotspot.prefs", saved: "dotspot.saved",
  submissions: "dotspot.submissions", reports: "dotspot.reports", notifications: "dotspot.notifications", theme: "dotspot.theme",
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
  login: (email: string, password: string, name?: string) => Promise<{ ok: boolean; error?: string }>;
  loginDemo: (admin?: boolean) => void;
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
}

const Ctx = createContext<StoreCtx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [saved, setSaved] = useState<string[]>([]);
  const [prefs, setPrefsState] = useState<UserPreferences>(DEFAULT_PREFS);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>(SEED_NOTIFICATIONS);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setUser(load<AppUser | null>(LS.user, null));
    setSaved(load<string[]>(LS.saved, []));
    setPrefsState(load<UserPreferences>(LS.prefs, DEFAULT_PREFS));
    setSubmissions(load<Submission[]>(LS.submissions, []));
    setReports(load<Report[]>(LS.reports, []));
    setNotifications(load<AppNotification[]>(LS.notifications, SEED_NOTIFICATIONS));
    setHydrated(true);
    // If Supabase is configured, restore the real session.
    if (isSupabaseConfigured) {
      const sb = createSupabaseBrowser();
      sb?.auth.getSession().then(({ data }) => {
        const u = data.session?.user;
        if (u) setUser({ id: u.id, name: (u.user_metadata?.name as string) || u.email?.split("@")[0] || "Builder", email: u.email || "", role: (u.user_metadata?.role as "admin" | "user") || "user", skills: [], ecosystems: [], experienceLevel: "any", remoteOnly: false });
      });
    }
  }, []);

  const persistUser = (u: AppUser | null) => { setUser(u); save(LS.user, u); };
  const setPrefs = useCallback((p: UserPreferences) => { setPrefsState(p); save(LS.prefs, p); }, []);
  const toggleSaved = useCallback((slug: string) => {
    setSaved((prev) => { const next = prev.includes(slug) ? prev.filter((s) => s !== slug) : [slug, ...prev]; save(LS.saved, next); return next; });
  }, []);
  const addSubmission = useCallback((s: Submission) => { setSubmissions((p) => { const n = [s, ...p]; save(LS.submissions, n); return n; }); }, []);
  const updateSubmission = useCallback((id: string, patch: Partial<Submission>) => { setSubmissions((p) => { const n = p.map((s) => (s.id === id ? { ...s, ...patch } : s)); save(LS.submissions, n); return n; }); }, []);
  const addReport = useCallback((r: Report) => { setReports((p) => { const n = [r, ...p]; save(LS.reports, n); return n; }); }, []);
  const resolveReport = useCallback((id: string, status: Report["status"]) => { setReports((p) => { const n = p.map((r) => (r.id === id ? { ...r, status } : r)); save(LS.reports, n); return n; }); }, []);
  const markRead = useCallback((id: string) => { setNotifications((p) => { const n = p.map((x) => (x.id === id ? { ...x, read: true } : x)); save(LS.notifications, n); return n; }); }, []);
  const markAllRead = useCallback(() => { setNotifications((p) => { const n = p.map((x) => ({ ...x, read: true })); save(LS.notifications, n); return n; }); }, []);
  const pushNotification = useCallback((n: Omit<AppNotification, "id" | "createdAt" | "read">) => {
    setNotifications((p) => { const next = [{ ...n, id: `n_${Date.now()}`, createdAt: new Date().toISOString(), read: false }, ...p]; save(LS.notifications, next); return next; });
  }, []);
  const updateUser = useCallback((patch: Partial<AppUser>) => { setUser((u) => { if (!u) return u; const n = { ...u, ...patch }; save(LS.user, n); return n; }); }, []);

  const login = useCallback(async (email: string, password: string, name?: string) => {
    if (isSupabaseConfigured) {
      const sb = createSupabaseBrowser();
      if (sb) {
        const { data, error } = await sb.auth.signInWithPassword({ email, password });
        if (error) return { ok: false, error: error.message };
        const u = data.user;
        persistUser({ id: u.id, name: (u.user_metadata?.name as string) || name || email.split("@")[0], email, role: (u.user_metadata?.role as "admin" | "user") || "user", skills: [], ecosystems: [], experienceLevel: "any", remoteOnly: false });
        return { ok: true };
      }
    }
    // Demo auth (Supabase not configured): any well-formed credentials work locally.
    if (!email.includes("@") || password.length < 6) return { ok: false, error: "Enter a valid email and a password of at least 6 characters." };
    persistUser({ id: `demo_${email}`, name: name || email.split("@")[0], email, role: "user", skills: [], ecosystems: [], experienceLevel: "any", remoteOnly: false });
    return { ok: true };
  }, []);

  const loginDemo = useCallback((admin = false) => {
    persistUser({ id: admin ? "demo_admin" : "demo_user", name: admin ? "Demo Admin" : "Demo Builder", email: admin ? "admin@dotspot.demo" : "builder@dotspot.demo", role: admin ? "admin" : "user", country: "India", skills: ["Solidity", "Frontend"], ecosystems: ["Ethereum", "Solana"], experienceLevel: "intermediate", remoteOnly: false });
  }, []);

  const logout = useCallback(async () => {
    if (isSupabaseConfigured) { const sb = createSupabaseBrowser(); await sb?.auth.signOut(); }
    persistUser(null);
  }, []);

  const value: StoreCtx = useMemo(() => ({
    user, demoMode: !isSupabaseConfigured, supabaseConfigured: isSupabaseConfigured,
    login, loginDemo, logout, saved, toggleSaved, prefs, setPrefs,
    submissions, addSubmission, updateSubmission, reports, addReport, resolveReport,
    notifications, markRead, markAllRead, pushNotification, updateUser,
  }), [user, saved, prefs, submissions, reports, notifications, login, loginDemo, logout, toggleSaved, setPrefs, addSubmission, updateSubmission, addReport, resolveReport, markRead, markAllRead, pushNotification, updateUser]);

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

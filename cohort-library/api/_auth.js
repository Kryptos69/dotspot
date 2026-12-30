import crypto from "node:crypto";

export const COOKIE = "ca_session";
const b64 = (s) => Buffer.from(s).toString("base64url");
export function sign(payload) {
  const secret = process.env.AUTH_SECRET || "dev-only-change-me";
  const body = b64(JSON.stringify({ ...payload, exp: Date.now() + 7 * 864e5 }));
  const sig = crypto.createHmac("sha256", secret).update(body).digest("base64url");
  return `${body}.${sig}`;
}
export function verify(token) {
  try {
    const secret = process.env.AUTH_SECRET || "dev-only-change-me";
    const [body, sig] = (token || "").split(".");
    const expect = crypto.createHmac("sha256", secret).update(body).digest("base64url");
    if (!crypto.timingSafeEqual(Buffer.from(sig || ""), Buffer.from(expect))) return null;
    const p = JSON.parse(Buffer.from(body, "base64url").toString());
    return p.exp > Date.now() ? p : null;
  } catch { return null; }
}
export const cookies = (req) => Object.fromEntries((req.headers.cookie || "").split(";").map(s => s.trim().split("=").map(decodeURIComponent)).filter(p => p[0]));
export const cookieHeader = (name, value, maxAge) =>
  `${name}=${encodeURIComponent(value)}; HttpOnly; Path=/; Max-Age=${maxAge}; SameSite=Lax${process.env.SITE_URL?.startsWith("https") || process.env.VERCEL ? "; Secure" : ""}`;
export const siteUrl = (req) => (process.env.SITE_URL || `${req.headers["x-forwarded-proto"] || "http"}://${req.headers.host}`).replace(/\/$/, "");
export const redirectUri = (req) => `${siteUrl(req)}/api/auth/callback`;

export function courseForRole(role) {
  try {
    const map = JSON.parse(process.env.DISCORD_ROLE_COURSE_MAP || "{}");
    if (map[role.id]) return map[role.id];
    if (map[role.name]) return map[role.name];
  } catch { /* fall through to name heuristics */ }
  const n = (role.name || "").toLowerCase();
  if (n.includes("rust")) return "rustbridge";
  if (n.includes("ui") || n.includes("design") || n.includes("ux")) return "uiux";
  if (n.includes("data")) return "data";
  return null;
}
export const configured = () => Boolean(process.env.DISCORD_CLIENT_ID && process.env.DISCORD_CLIENT_SECRET && process.env.AUTH_SECRET);

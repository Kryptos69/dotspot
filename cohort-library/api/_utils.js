export const SB = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
export const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
export const configured = () => Boolean(SB && KEY);
export async function sb(path, opts = {}) {
  const r = await fetch(`${SB}/rest/v1/${path}`, {
    ...opts,
    headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json", Prefer: "resolution=ignore-duplicates,return=representation", ...(opts.headers || {}) },
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`Supabase ${r.status}: ${t.slice(0, 300)}`);
  return t ? JSON.parse(t) : [];
}
export const isAdmin = (req) => {
  const pw = process.env.ADMIN_PASSWORD;
  return Boolean(pw) && (req.headers["x-admin-password"] === pw || req.headers.authorization === `Bearer ${pw}`);
};
export const send = (res, code, obj) => { res.status(code).json(obj); };
export const FALLBACK_IMG = {
  Video: "https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg",
  Book: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=1200&auto=format&fit=crop",
  Link: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=1200&auto=format&fit=crop",
  Snippet: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?q=80&w=1200&auto=format&fit=crop",
};
export const ytId = (u) => (u || "").match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/)?.[1];

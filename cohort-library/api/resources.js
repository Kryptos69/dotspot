import { sb, configured, isAdmin, send } from "./_utils.js";

export default async function handler(req, res) {
  if (req.method === "GET") {
    if (!configured()) return send(res, 200, { fallback: true, items: [] });
    try {
      const items = await sb("resources?select=*&order=created_at.desc&limit=500");
      return send(res, 200, { fallback: !items.length, items });
    } catch (e) { return send(res, 200, { fallback: true, items: [], error: e.message }); }
  }
  if (!process.env.ADMIN_PASSWORD) return send(res, 503, { error: "ADMIN_PASSWORD not set on server" });
  if (!configured()) return send(res, 503, { error: "Supabase not configured" });
  if (!isAdmin(req)) return send(res, 401, { error: "Wrong admin password" });

  if (req.method === "POST") {
    const b = req.body || {};
    if (!b.title) return send(res, 400, { error: "title required" });
    try {
      const [row] = await sb("resources", { method: "POST", body: JSON.stringify({
        cohort: b.cohort || "data", no: b.no || "NEW", title: b.title, date: b.date || new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
        level: b.level || "Video", img: b.img || null, video: b.video || "https://discord.com/",
        tags: b.tags || [], notes: b.notes || [],
      })});
      return send(res, 201, { ok: true, item: row });
    } catch (e) { return send(res, 500, { error: e.message }); }
  }
  if (req.method === "DELETE") {
    const id = req.query?.id; if (!id) return send(res, 400, { error: "id required" });
    try { await sb(`resources?id=eq.${encodeURIComponent(id)}`, { method: "DELETE", headers: { Prefer: "return=minimal" } }); return send(res, 200, { ok: true }); }
    catch (e) { return send(res, 500, { error: e.message }); }
  }
  return send(res, 405, { error: "method not allowed" });
}

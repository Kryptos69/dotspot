import { useState } from "react";
import { ArrowLeft, Trash2, Plus, Lock } from "lucide-react";

// Admin manually adds resources. Form asks 3 things:
//   Which?  -> type (Video / Book / PDF / Link / Notes / Snippet)
//   Where?  -> cohort + sprint/week/topic  (that decides where it shows)
//   What?   -> title, link, and the notes themselves
export default function Admin({ items, onChanged }) {
  const [pw, setPw] = useState(() => sessionStorage.getItem("cl-admin-pw") || "");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [f, setF] = useState({ title: "", video: "", level: "Video", cohort: "data", topic: "", tags: "", notes: "" });
  const set = (k, v) => setF({ ...f, [k]: v });
  const headers = () => ({ "Content-Type": "application/json", "x-admin-password": pw });

  async function act(fn, ok) {
    setBusy(true); setMsg("");
    try {
      const r = await fn();
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || `Error ${r.status}`);
      setMsg(ok(d)); sessionStorage.setItem("cl-admin-pw", pw); onChanged?.();
    } catch (e) { setMsg("⚠ " + e.message); } finally { setBusy(false); }
  }
  const yt = (f.video.match(/(?:v=|youtu\.be\/)([\w-]{11})/) || [])[1];
  const add = () => act(() => fetch("/api/resources", { method: "POST", headers: headers(), body: JSON.stringify({
      title: f.title, video: f.video || "https://discord.com/", level: f.level, cohort: f.cohort,
      tags: [...f.tags.split(",").map(s => s.trim()).filter(Boolean), ...(f.topic ? [f.topic.toLowerCase().replace(/\s+/g, "-")] : [])],
      notes: f.notes.split("\n").map(s => s.trim()).filter(Boolean),
      img: yt ? `https://i.ytimg.com/vi/${yt}/hqdefault.jpg` : null,
    })}), () => { setF({ ...f, title: "", video: "", tags: "", notes: "", topic: "" }); return "Added ✓ — it's live in the library now."; });
  const del = (id, t) => act(() => fetch(`/api/resources?id=${encodeURIComponent(id)}`, { method: "DELETE", headers: headers() }), () => `Deleted: ${t}`);

  return (
    <div className="admin">
      <a className="btn btnGhost btnSmall" href="#top" onClick={() => location.hash = ""}><ArrowLeft size={15} /> Back to library</a>
      <h1>Admin <span>upload</span></h1>
      <p className="adminSub">Only you (password below). Fill Which → Where → What, hit Add — it appears in the library instantly.</p>

      <label className="field"><span><Lock size={13} /> Admin password</span>
        <input type="password" value={pw} onChange={e => setPw(e.target.value)} placeholder="••••••••" /></label>
      {msg && <p className="adminMsg">{msg}</p>}

      <form className="adminForm" onSubmit={e => { e.preventDefault(); add(); }}>
        <h3>1 · Which type is it?</h3>
        <label className="field"><span>Type</span>
          <select value={f.level} onChange={e => set("level", e.target.value)}>
            <option>Video</option><option>Video · Playlist</option><option>Book · PDF</option>
            <option>Notes</option><option>Link · Setup</option><option>Snippet</option><option>Career</option>
          </select></label>

        <h3>2 · Where does it belong?</h3>
        <div className="row2">
          <label className="field"><span>Cohort</span>
            <select value={f.cohort} onChange={e => set("cohort", e.target.value)}>
              <option value="data">Data Engineering</option>
              <option value="uiux">UI/UX Design</option>
              <option value="rustbridge">RustBridge</option>
            </select></label>
          <label className="field"><span>Sprint / Week / Topic</span>
            <input value={f.topic} onChange={e => set("topic", e.target.value)} placeholder="Sprint 1 Week 2" /></label>
        </div>

        <h3>3 · What is it?</h3>
        <label className="field"><span>Title *</span><input required value={f.title} onChange={e => set("title", e.target.value)} placeholder="Day 5 — Snowflake RBAC deep dive" /></label>
        <label className="field"><span>Link (YouTube / PDF / Drive / doc)</span><input value={f.video} onChange={e => set("video", e.target.value)} placeholder="https://youtu.be/…  (leave blank for text-only notes)" /></label>
        <label className="field"><span>Notes — one point per line</span>
          <textarea rows={6} value={f.notes} onChange={e => set("notes", e.target.value)} placeholder={"Key point 1…\nKey point 2…\nExercise: …"} /></label>
        <label className="field"><span>Extra tags (comma separated)</span><input value={f.tags} onChange={e => set("tags", e.target.value)} placeholder="snowflake, sql" /></label>
        <button className="btn btnPrimary big" disabled={busy || !pw || !f.title}><Plus size={16} /> Add to library</button>
      </form>

      <h3 className="adminListHead">Uploaded ({items.length}) — delete:</h3>
      {items.slice(0, 40).map(s => (
        <div className="adminRow" key={s.id}>
          <span className="mono">{s.level}</span><p>{s.title}</p>
          <button className="iconBtn" title="Delete" disabled={!pw} onClick={() => del(s.id, s.title)}><Trash2 size={16} /></button>
        </div>))}
      <p className="adminNote">Needs Supabase connected (see README) — otherwise uploads can't be saved for students. Local dev: use <code>npx vercel dev</code> so <code>/api</code> works.</p>
    </div>
  );
}

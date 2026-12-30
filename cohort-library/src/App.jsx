import { useEffect, useMemo, useRef, useState } from "react";
import { Home, BookOpen, Clock3, Bookmark, Archive, Plus, Search, Pin, PinOff, Pencil, Trash2, ArrowLeft, ChevronLeft, ChevronRight, Download, ExternalLink, Check, X, UploadCloud, LayoutGrid, Rows3, List, Eye, RotateCcw, Folder, Link2, GraduationCap, LogIn, LogOut, Maximize2, Minimize2, Share2, FileDown } from "lucide-react";
import { cohorts, sessions } from "./data.js";

/* ---------- helpers & seeds ---------- */
const load = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage full (large files) */ } };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const fmt = (d) => d ? new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "";
const ytId = (u) => (u || "").match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/)?.[1];
const typeOf = (level = "") => level.startsWith("Video") ? "Video" : level.includes("PDF") ? "PDF" : level.startsWith("Link") ? "Link" : level.startsWith("Snippet") ? "Text" : "Note";

const COVERS = {
  data: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?q=80&w=1200&auto=format&fit=crop",
  uiux: "https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?q=80&w=1200&auto=format&fit=crop",
  rustbridge: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=1200&auto=format&fit=crop",
};
const seedClasses = () => cohorts.map((c, i) => ({
  id: c.id, name: c.name, subject: c.name, instructor: "", desc: c.blurb,
  color: { data: "#315C4D", uiux: "#8A6D3B", rustbridge: "#4E5D6B" }[c.id] || "#315C4D", coverImg: COVERS[c.id] || "", pinned: i === 0, createdAt: Date.now() - i * 864e5, updatedAt: Date.now() - i * 864e5,
}));
const seedNotes = () => sessions.map(s => ({
  id: "n" + s.id, title: s.title, classId: s.cohort, type: typeOf(s.level),
  desc: (s.notes[0] || "").replace(/\n/g, " "), body: s.notes, tags: s.tags,
  url: s.video, thumb: s.img, createdAt: new Date(s.date).getTime() || Date.now(), modifiedAt: new Date(s.date).getTime() || Date.now(),
  fileData: null, fileName: "",
}));

const NAV = [
  ["home", "Overview", Home], ["library", "My Library", BookOpen], ["classes", "My Classes", GraduationCap],
  ["recent", "Recent Notes", Clock3], ["bookmarks", "Bookmarks", Bookmark], ["archive", "Archive", Archive],
];
const go = (hash) => { location.hash = hash; };
const parseRoute = () => {
  const raw = location.hash.replace(/^#\/?/, "");
  const [path, qs] = raw.split("?");
  const [view, param] = path.split("/");
  return { view: view || "home", param: param ? decodeURIComponent(param) : null, query: new URLSearchParams(qs || "") };
};

/* ---------- forms ---------- */
function NoteForm({ classes, initial, presetClass, presetType, onSave, onCancel }) {
  const [f, setF] = useState(initial || { title: "", classId: presetClass || classes[0]?.id || "", type: ["Note", "PDF", "Image", "Video", "Link", "Text"].includes(presetType) ? presetType : "Note", desc: "", tags: "", url: "", body: "", fileData: null, fileName: "" });
  const [drag, setDrag] = useState(false);
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));
  const readFile = (file) => {
    if (!file) return;
    if (file.size > 3_000_000) return alert("File is over 3 MB — browser storage is limited. Link it instead (Google Drive / PDF URL).");
    const r = new FileReader();
    r.onload = () => setF(p => ({ ...p, fileData: r.result, fileName: file.name, type: file.type.includes("pdf") ? "PDF" : file.type.startsWith("image") ? "Image" : p.type }));
    r.readAsDataURL(file);
  };
  return (
    <form className="formPage" onSubmit={e => { e.preventDefault(); onSave({ ...f, tags: f.tags.split(",").map(s => s.trim()).filter(Boolean), body: f.body.split("\n").map(s => s.trim()).filter(Boolean) }); }}>
      <button type="button" className="backBtn" onClick={onCancel}><ArrowLeft size={16} /> Back</button>
      <h1 className="pageTitle">{initial?.id ? "Edit note" : "New note"}</h1>
      <p className="mut">Which type · Where it belongs · What it is</p>
      <div className="formGrid">
        <label className="fld span2"><span>Title *</span><input required value={f.title} onChange={e => set("title", e.target.value)} placeholder="e.g. Day 5 — Snowflake RBAC deep dive" /></label>
        <label className="fld"><span>Class (where)</span>
          <select value={f.classId} onChange={e => set("classId", e.target.value)}>{classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <label className="fld"><span>Type (which)</span>
          <select value={f.type} onChange={e => set("type", e.target.value)}>{["Note", "PDF", "Image", "Video", "Link", "Text"].map(t => <option key={t}>{t}</option>)}</select></label>
        <label className="fld span2"><span>Summary</span><input value={f.desc} onChange={e => set("desc", e.target.value)} placeholder="One-line description shown in lists" /></label>
        <label className="fld span2"><span>Link URL (YouTube / PDF / Drive — optional)</span><input value={f.url} onChange={e => set("url", e.target.value)} placeholder="https://…" /></label>
        <label className="fld span2"><span>Tags (comma separated)</span><input value={f.tags} onChange={e => set("tags", e.target.value)} placeholder="snowflake, sql" /></label>
        <label className="fld span2"><span>Note content — one paragraph or point per line</span><textarea rows={8} value={f.body} onChange={e => set("body", e.target.value)} placeholder={"Key point 1…\nKey point 2…"} /></label>
        <div className={`drop span2 ${drag ? "drag" : ""}`}
          onDragOver={e => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
          onDrop={e => { e.preventDefault(); setDrag(false); readFile(e.dataTransfer.files[0]); }}>
          <UploadCloud size={22} />
          <p><b>Drop a PDF or image here</b>, or click to browse<br /><small>Stored on this device (max 3 MB). Larger files: use a Drive link above.</small></p>
          {f.fileName && <p className="fileChip"><Check size={14} /> {f.fileName}</p>}
          <input type="file" accept=".pdf,image/*" onChange={e => readFile(e.target.files[0])} />
        </div>
      </div>
      <div className="formActions">
        <button type="submit" className="btnPrimary"><Check size={16} /> {initial?.id ? "Save changes" : "Add to library"}</button>
        <button type="button" className="btnGhost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

function ClassForm({ initial, onSave, onCancel }) {
  const [f, setF] = useState(initial || { name: "", subject: "", instructor: "", desc: "", color: "#315C4D" });
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));
  return (
    <form className="formPage narrow" onSubmit={e => { e.preventDefault(); onSave(f); }}>
      <button type="button" className="backBtn" onClick={onCancel}><ArrowLeft size={16} /> Back</button>
      <h1 className="pageTitle">{initial?.id ? "Edit class" : "New class"}</h1>
      <div className="formGrid single">
        <label className="fld"><span>Class name *</span><input required value={f.name} onChange={e => set("name", e.target.value)} placeholder="e.g. Data Engineering" /></label>
        <label className="fld"><span>Subject / category</span><input value={f.subject} onChange={e => set("subject", e.target.value)} placeholder="e.g. Data &amp; Analytics" /></label>
        <label className="fld"><span>Instructor (optional)</span><input value={f.instructor} onChange={e => set("instructor", e.target.value)} /></label>
        <label className="fld"><span>Description</span><textarea rows={3} value={f.desc} onChange={e => set("desc", e.target.value)} /></label>
        <label className="fld"><span>Cover colour</span>
          <span className="swatches">{["#315C4D", "#9A6B2F", "#5B5EA6", "#A6533A", "#3E6B8A", "#6B4A71"].map(c =>
            <button type="button" key={c} className={f.color === c ? "on" : ""} style={{ background: c }} onClick={() => set("color", c)} aria-label={c} />)}</span></label>
      </div>
      <div className="formActions"><button className="btnPrimary" type="submit"><Check size={16} /> Save class</button>
        <button type="button" className="btnGhost" onClick={onCancel}>Cancel</button></div>
    </form>
  );
}

function CalendarWidget({ notes }) {
  const [off, setOff] = useState(0);
  const now = new Date(), view = new Date(now.getFullYear(), now.getMonth() + off, 1);
  const y = view.getFullYear(), m = view.getMonth();
  const first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate();
  const has = (d) => notes.some(n => { const t = new Date(n.createdAt); return t.getFullYear() === y && t.getMonth() === m && t.getDate() === d; });
  const isToday = (d) => now.getFullYear() === y && now.getMonth() === m && now.getDate() === d;
  return (
    <div className="cal">
      <div className="calHead"><span>{view.toLocaleDateString("en-US", { month: "long" }).toLowerCase()} {y}</span>
        <span><button onClick={() => setOff(off - 1)} aria-label="Previous month"><ChevronLeft size={15} /></button>
          <button onClick={() => setOff(off + 1)} aria-label="Next month"><ChevronRight size={15} /></button></span></div>
      <div className="calGrid calDow">{["sun", "mon", "tue", "wed", "thu", "fri", "sat"].map(d => <span key={d}>{d}</span>)}</div>
      <div className="calGrid">
        {Array.from({ length: first }).map((_, i) => <span key={"x" + i} />)}
        {Array.from({ length: days }).map((_, i) => { const d = i + 1; return (
          <button key={d} className={`${isToday(d) ? "today" : ""} ${has(d) ? "has" : ""}`} onClick={() => has(d) && go("#/library")}>{d}{has(d) && <i />}</button>); })}
      </div>
    </div>
  );
}

/* ---------- app ---------- */
export default function App() {
  const [route, setRoute] = useState(parseRoute);
  const [classes, setClasses] = useState(() => load("ca-classes-v1", null) || seedClasses());
  const [notes, setNotes] = useState(() => load("ca-notes-v1", null) || seedNotes());
  const [bookmarks, setBookmarks] = useState(() => load("ca-bookmarks", []));
  const [archived, setArchived] = useState(() => load("ca-archived", []));
  const [recents, setRecents] = useState(() => load("ca-recents", []));
  const [completed, setCompleted] = useState(() => load("ca-completed", []));
  const [progress, setProgress] = useState(() => load("ca-progress", {}));
  const [toast, setToast] = useState("");
  const [confirm, setConfirm] = useState(null);
  const [wide, setWide] = useState(false);
  const [fontStep, setFontStep] = useState(() => load("ca-font", 1));
  const [scrollPct, setScrollPct] = useState(0);
  const [libQuery, setLibQuery] = useState("");
  const [user, setUser] = useState(null);
  const [focusMode, setFocusMode] = useState(false);
  useEffect(() => {
    fetch("/api/auth/me").then(r => r.json()).then(d => setUser(d.user || null)).catch(() => {});
    if (location.hash.includes("auth_error=config")) setToast("Discord sign-in not set up yet — admin needs to add Discord keys in Vercel");
    else if (location.hash.includes("auth_error")) setToast("Discord sign-in failed — check server env vars");
  }, []);
  const logout = () => fetch("/api/auth/logout", { method: "POST" }).then(() => setUser(null)).catch(() => setUser(null));
  const searchRef = useRef(null);

  useEffect(() => { save("ca-classes-v1", classes); }, [classes]);
  useEffect(() => { save("ca-notes-v1", notes); }, [notes]);
  useEffect(() => { save("ca-bookmarks", bookmarks); }, [bookmarks]);
  useEffect(() => { save("ca-archived", archived); }, [archived]);
  useEffect(() => { save("ca-recents", recents); }, [recents]);
  useEffect(() => { save("ca-completed", completed); }, [completed]);
  useEffect(() => { save("ca-progress", progress); }, [progress]);
  useEffect(() => { save("ca-font", fontStep); }, [fontStep]);
  useEffect(() => {
    const f = () => { setRoute(parseRoute()); setScrollPct(0); window.scrollTo(0, 0); };
    addEventListener("hashchange", f); return () => removeEventListener("hashchange", f);
  }, []);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(""), 2600); return () => clearTimeout(t); }, [toast]);
  useEffect(() => {
    const f = (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); go("#/library"); setTimeout(() => searchRef.current?.focus(), 60); } };
    addEventListener("keydown", f); return () => removeEventListener("keydown", f);
  }, []);

  const classOf = (id) => classes.find(c => c.id === id);
  const activeNotes = notes.filter(n => !archived.includes(n.id));
  const touchRecent = (id) => setRecents(r => [{ id, at: Date.now() }, ...r.filter(x => x.id !== id)].slice(0, 30));
  const toggle = (set, arr, id) => set(arr.includes(id) ? arr.filter(x => x !== id) : [...arr, id]);
  const openNote = (id) => { touchRecent(id); go(`#/read/${id}`); };

  /* reader side-effects */
  const reading = route.view === "read" ? notes.find(n => n.id === route.param) : null;
  useEffect(() => {
    if (!reading) return;
    touchRecent(reading.id); window.scrollTo(0, 0);
    const onScroll = () => {
      const el = document.documentElement, max = el.scrollHeight - innerHeight, pct = max > 0 ? Math.min(1, el.scrollTop / max) : 1;
      setScrollPct(pct);
      setProgress(p => (p[reading.id] || 0) >= pct ? p : { ...p, [reading.id]: pct });
    };
    addEventListener("scroll", onScroll, { passive: true }); onScroll();
    return () => removeEventListener("scroll", onScroll);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route.param]);

  const readingSiblings = reading ? activeNotes.filter(n => n.classId === reading.classId).sort((a, b) => b.createdAt - a.createdAt) : [];
  const rIdx = reading ? readingSiblings.findIndex(n => n.id === reading.id) : -1;

  const saveNote = (data, existing) => {
    if (existing?.id) {
      setNotes(ns => ns.map(n => n.id === existing.id ? { ...n, ...data, tags: Array.isArray(data.tags) ? data.tags : n.tags, modifiedAt: Date.now() } : n));
      setToast("Note updated");
    } else {
      const n = { id: uid(), createdAt: Date.now(), modifiedAt: Date.now(), fileName: "", fileData: null, ...data };
      setNotes(ns => [n, ...ns]); setToast("Added to library");
      go(`#/read/${n.id}`); return;
    }
    go(`#/read/${existing.id}`);
  };
  const saveClass = (data, existing) => {
    if (existing?.id) { setClasses(cs => cs.map(c => c.id === existing.id ? { ...c, ...data, updatedAt: Date.now() } : c)); setToast("Class updated"); }
    else { const c = { id: uid(), pinned: false, createdAt: Date.now(), updatedAt: Date.now(), ...data }; setClasses(cs => [...cs, c]); setToast("Class created"); }
    go("#/classes");
  };
  const deleteClass = (c) => setConfirm({
    title: `Delete “${c.name}”?`, msg: "Its notes will move to the Archive (nothing is lost permanently).",
    ok: () => {
      setArchived(a => [...new Set([...a, ...notes.filter(n => n.classId === c.id).map(n => n.id)])]);
      setClasses(cs => cs.filter(x => x.id !== c.id)); setToast("Class deleted — notes archived"); go("#/classes");
    },
  });

  const noteRow = (n, mode = "list") => {
    const c = classOf(n.classId);
    return (
      <article key={n.id} className={`noteRow ${mode}`}>
        {(mode !== "compact") && <button className="noteThumb" onClick={() => openNote(n.id)} aria-label={n.title}>
          {n.thumb ? <img src={n.thumb} alt="" loading="lazy" /> : n.fileData && n.type === "Image"
            ? <img src={n.fileData} alt="" /> : <span className="thumbType" style={{ background: (c?.color || "#315C4D") + "22", color: c?.color }}>{n.type}</span>}
        </button>}
        <div className="noteMain">
          <button className="noteTitle" onClick={() => openNote(n.id)}>{n.title}</button>
          {mode !== "compact" && n.desc && <p className="noteDesc">{n.desc}</p>}
          <p className="noteMeta">
            <span>{c?.name || "—"}</span><span>{fmt(n.modifiedAt)}</span>
            <span>{Math.max(1, Math.round(((n.body || []).join(" ").split(/\s+/).filter(Boolean).length + (n.desc || "").split(/\s+/).filter(Boolean).length) / 180))} min read</span>
            <span>{n.type}</span>
            {progress[n.id] > 0.05 && !completed.includes(n.id) && <span className="pct">{Math.round(progress[n.id] * 100)}% read</span>}
            {completed.includes(n.id) && <span className="pct done"><Check size={12} /> Finished</span>}
          </p>
          {mode === "grid" && n.tags?.length > 0 && <p className="tags">{n.tags.map(t => <span key={t}>{t}</span>)}</p>}
        </div>
        {mode === "list" && n.tags?.length > 0 && <span className="rowTags">{n.tags.slice(0, 2).map(t => <span key={t}>{t}</span>)}</span>}
        <button className={`rowIcon ${bookmarks.includes(n.id) ? "on" : ""}`} title="Bookmark" onClick={() => toggle(setBookmarks, bookmarks, n.id)}>
          <Bookmark size={17} fill={bookmarks.includes(n.id) ? "currentColor" : "none"} /></button>
      </article>
    );
  };

  const greeting = useMemo(() => {
    const h = new Date().getHours();
    return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
  }, []);

  const activeNav = route.view === "read" ? "library" : route.view === "class" ? "classes" : route.view === "new" || route.view === "edit-note" || route.view === "new-class" || route.view === "edit-class" ? "" : route.view;
  const viewClass = route.view === "class" ? classOf(route.param) : null;
  const editNoteObj = route.view === "edit-note" ? notes.find(n => n.id === route.param) : null;

  const sidebar = (
    <aside className="sidebar">
      <button className="brand" onClick={() => go("#/")}><span className="brandA">A</span><span className="brandName">Class Archive</span></button>
      <nav className="sideNav">
        {NAV.map(([k, label, Icon]) => {
          const count = k === "bookmarks" ? bookmarks.length : k === "archive" ? archived.length : k === "library" ? activeNotes.length : k === "classes" ? classes.length : null;
          return <button key={k} className={activeNav === k ? "on" : ""} onClick={() => go(k === "home" ? "#/" : `#/${k}`)}>
            <Icon size={17} />{label}{count !== null && <span className="navCount">{count}</span>}</button>;
        })}
      </nav>
      <p className="sideLabel">Your collections</p>
      <div className="sideClasses">
        {classes.map(c =>
          <button key={c.id} className="sideClass" onClick={() => go(`#/class/${c.id}`)}>
            <Folder size={15} />{c.name}{c.pinned && <Pin size={12} className="pinIco" />}</button>)}
        <button className="sideClass add" onClick={() => go("#/new-class")}><Plus size={15} /> New Collection</button>
      </div>
      <div className="sideFoot">
        <button className="sideQuote" onClick={() => go("#/recent")}><span>Keep learning.<br />Keep growing.</span><ChevronRight size={16} /></button>
        {user ? (
          <div className="sideUser">
            {user.avatarUrl ? <img className="avatarImg" src={user.avatarUrl} alt="" /> : <span className="avatar">{(user.globalName || "U")[0]}</span>}
            <span className="sideUserName">{user.globalName}</span>
            <button className="sideLogout" title="Sign out" onClick={logout}><LogOut size={15} /></button>
          </div>
        ) : (
          <a className="discordBtn" href="/api/auth/login"><LogIn size={16} /> Sign in with Discord</a>
        )}
      </div>
    </aside>
  );

  return (
    <div className={`shell ${focusMode ? "focusMode" : ""}`}>
      {sidebar}
      <main className="main">
        <header className="topbar">
          <button className="mBrand" onClick={() => go("#/")}>A<span>Class Archive</span></button>
          <label className="topSearch"><Search size={16} />
            <input value={libQuery} onChange={e => { setLibQuery(e.target.value); if (route.view !== "library") go("#/library"); }} placeholder="search notes, classes, or tags…" />
            <kbd>⌘K</kbd></label>
          <span className="topRight"><span className="topCount">{activeNotes.length} notes</span>
            {user ? <button className="topAvatar" onClick={logout} title={`${user.globalName} — sign out`}>{user.avatarUrl ? <img src={user.avatarUrl} alt="" /> : (user.globalName || "U")[0]}</button>
              : <a className="btnGhost sm signInTop" href="/api/auth/login"><LogIn size={14} /> Discord sign-in</a>}
            <button className="btnDark smTop" onClick={() => go("#/new")}><Plus size={15} /> New note</button></span>
        </header>
        {route.view === "read" && reading && (() => {
          const c = classOf(reading.classId), yt = ytId(reading.url), isPdfUrl = /\.pdf($|\?)/i.test(reading.url || "");
          const prev = readingSiblings[rIdx + 1], nextN = readingSiblings[rIdx - 1];
          return (
            <div className="readerWrap">
              <div className="readProgress"><i style={{ width: `${scrollPct * 100}%` }} /></div>
              <div className="readerBar">
                <button className="backBtn" onClick={() => c ? go(`#/class/${c.id}`) : go("#/library")}><ArrowLeft size={16} /> {c?.name || "Library"}</button>
                <span className="readerTools">
                  <button className="toolBtn" title="Reading width" onClick={() => setWide(!wide)}>{wide ? "Narrow" : "Wide"}</button>
                  <button className="toolBtn" onClick={() => setFontStep(s => Math.max(0, s - 1))}>A−</button>
                  <button className="toolBtn" onClick={() => setFontStep(s => Math.min(2, s + 1))}>A+</button>
                  <button className={`toolBtn ${bookmarks.includes(reading.id) ? "on" : ""}`} title="Bookmark" onClick={() => toggle(setBookmarks, bookmarks, reading.id)}><Bookmark size={16} fill={bookmarks.includes(reading.id) ? "currentColor" : "none"} /></button>
                  <button className="toolBtn" title="Edit" onClick={() => go(`#/edit-note/${reading.id}`)}><Pencil size={16} /></button>
                  <button className="toolBtn" title="Share link" onClick={() => { navigator.clipboard?.writeText(location.href); setToast("Link copied"); }}><Share2 size={16} /></button>
                  <button className="toolBtn" title="Focus mode" onClick={() => setFocusMode(!focusMode)}>{focusMode ? <Minimize2 size={16} /> : <Maximize2 size={16} />}</button>
                  <button className="toolBtn" title="Archive" onClick={() => { toggle(setArchived, archived, reading.id); setToast("Moved to Archive"); go("#/library"); }}><Archive size={16} /></button>
                </span>
              </div>
              <article className={`reader ${wide ? "wide" : ""}`} style={{ "--readfs": ["16px", "18.5px", "21px"][fontStep] }}>
                <p className="readerMeta"><button onClick={() => c && go(`#/class/${c.id}`)}>{c?.name}</button><span>{reading.type}</span><span>Added {fmt(reading.createdAt)}</span>{reading.modifiedAt !== reading.createdAt && <span>· Updated {fmt(reading.modifiedAt)}</span>}</p>
                <h1>{reading.title}</h1>
                {reading.desc && <p className="readerLede">{reading.desc}</p>}
                {yt && <div className="player"><iframe src={`https://www.youtube-nocookie.com/embed/${yt}`} title={reading.title} allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowFullScreen /></div>}
                {reading.fileData && reading.type === "Image" && <img className="docImg" src={reading.fileData} alt={reading.fileName} />}
                {(reading.fileData && reading.type === "PDF") && <iframe className="pdfFrame" src={reading.fileData} title={reading.fileName} />}
                {!reading.fileData && isPdfUrl && <iframe className="pdfFrame" src={reading.url} title={reading.title} />}
                {reading.body?.length > 0 && <div className="readBody">{reading.body.map((p, i) => <p key={i}>{p}</p>)}</div>}
                {reading.tags?.length > 0 && <p className="tags big">{reading.tags.map(t => <span key={t}>{t}</span>)}</p>}
                <div className="readerActions">
                  {(reading.fileData || reading.url) && <a className="btnGhost" href={reading.fileData || reading.url} download={reading.fileName || undefined} target={reading.fileData ? undefined : "_blank"} rel="noreferrer"><Download size={15} /> Download original</a>}
                  {reading.url && !reading.fileData && <a className="btnGhost" href={reading.url} target="_blank" rel="noreferrer"><ExternalLink size={15} /> Open source</a>}
                  <button className="btnGhost" onClick={() => toggle(setCompleted, completed, reading.id)}>{completed.includes(reading.id) ? <><Check size={15} /> Finished</> : <><Eye size={15} /> Mark finished</>}</button>
                  <button className="btnGhost" onClick={() => {
                    const md = `# ${reading.title}\n\n${reading.desc || ""}\n\n${(reading.body || []).join("\n\n")}\n\nTags: ${(reading.tags || []).join(", ")}`;
                    const a = document.createElement("a");
                    a.href = URL.createObjectURL(new Blob([md], { type: "text/markdown" }));
                    a.download = reading.title.replace(/[^\w-]+/g, "-") + ".md"; a.click(); URL.revokeObjectURL(a.href);
                  }}><FileDown size={15} /> Download .md</button>
                </div>
                {readingSiblings.filter(n => n.id !== reading.id).length > 0 && (
                  <section className="related"><h3>More in {c?.name}</h3>
                    <div className="noteList">{readingSiblings.filter(n => n.id !== reading.id).slice(0, 3).map(n => noteRow(n, "compact"))}</div></section>
                )}
                <nav className="prevNext">
                  {prev ? <button onClick={() => openNote(prev.id)}><ChevronLeft size={16} /><span>Previous<small>{prev.title}</small></span></button> : <span />}
                  {nextN ? <button className="right" onClick={() => openNote(nextN.id)}><span>Next<small>{nextN.title}</small></span><ChevronRight size={16} /></button> : <span />}
                </nav>
              </article>
            </div>
          );
        })()}

        {route.view === "read" && !reading && <Empty title="This note no longer exists." action={<button className="btnPrimary" onClick={() => go("#/library")}>Back to Library</button>} />}

        {(route.view === "home") && (
          <div className="page homePage">
            <section className="hero">
              <img className="heroImg" src="https://images.unsplash.com/photo-1507842217343-583bb7270b66?q=80&w=1600&auto=format&fit=crop" alt="" />
              <div className="heroText">
                <p className="heroKicker">— {greeting.toLowerCase()},</p>
                <h1>keep your notes close.</h1>
                <p>your personal library for everything you learn.</p>
                <button className="heroBtn" onClick={() => go("#/library")}>explore library <ChevronRight size={15} /></button>
              </div>
              <span className="heroChip"><BookOpen size={14} /> {activeNotes.length} notes</span>
            </section>
            {user && (
              <div className="userBar">
                {user.avatarUrl ? <img className="avatarImg" src={user.avatarUrl} alt="" /> : <span className="avatar">{(user.globalName || "U")[0]}</span>}
                <span className="userBarName">{user.globalName}<small>@{user.username}</small></span>
                <span className="rolePills">
                  {user.roles?.length ? user.roles.map(r => <span key={r.id} className="rolePill" title={r.course ? `Course: ${classOf(r.course)?.name || r.course}` : undefined}>{r.name}{r.course && <b>{classOf(r.course)?.name || r.course}</b>}</span>)
                    : <span className="rolePill dim">No server roles found</span>}
                </span>
              </div>
            )}
            {(() => {
              const cont = recents.map(r => notes.find(n => n.id === r.id)).filter(n => n && !archived.includes(n.id) && !completed.includes(n.id)).slice(0, 3);
              const recentAdded = [...activeNotes].sort((a, b) => b.createdAt - a.createdAt).slice(0, 5);
              return (
                <div className="homeGrid">
                  <div className="homeMain">
                    <section><SectionHead title="your classes" linkLabel="view all →" onLink={() => go("#/classes")} />
                      <div className="classGrid homeClasses">{classes.map(c => <ClassCard key={c.id} c={c} mine={user?.courses?.includes(c.id)} count={activeNotes.filter(n => n.classId === c.id).length} onOpen={() => go(`#/class/${c.id}`)} />)}</div></section>
                    {cont.length > 0 && <section><SectionHead title="continue reading" linkLabel="recent notes →" onLink={() => go("#/recent")} />
                      <div className="noteList">{cont.map(n => noteRow(n))}</div></section>}
                    <section><SectionHead title="recent notes" linkLabel="view all →" onLink={() => go("#/library")} />
                      <div className="noteList">{recentAdded.map(n => noteRow(n))}</div></section>
                  </div>
                  <aside className="rail">
                    <button className="btnDark wide" onClick={() => go("#/new")}><Plus size={16} /> add new note</button>
                    <div className="quickCard">
                      <button onClick={() => go("#/new?type=PDF")}><UploadCloud size={16} /> upload file</button>
                      <button onClick={() => go("#/new?type=Note")}><Pencil size={16} /> write notes</button>
                      <button onClick={() => go("#/new?type=Link")}><Link2 size={16} /> add link</button>
                    </div>
                    <CalendarWidget notes={activeNotes} />
                    <div className="quoteCard"><p>a little progress<br />each day adds up.</p><span>—</span></div>
                  </aside>
                </div>
              );
            })()}
          </div>
        )}

        {route.view === "classes" && <ClassesPage classes={classes} notes={activeNotes} mineIds={user?.courses || []} onOpen={(id) => go(`#/class/${id}`)}
          onNew={() => go("#/new-class")} onEdit={(c) => go(`#/edit-class/${c.id}`)}
          onPin={(c) => setClasses(cs => cs.map(x => x.id === c.id ? { ...x, pinned: !x.pinned } : x))}
          onDelete={deleteClass} />}

        {route.view === "new-class" && <ClassForm onSave={(d) => saveClass(d)} onCancel={() => go("#/classes")} />}
        {route.view === "edit-class" && (() => { const c = classes.find(x => x.id === route.param); return c ? <ClassForm initial={c} onSave={(d) => saveClass(d, c)} onCancel={() => go(`#/class/${c.id}`)} /> : <Empty title="Class not found." />; })()}

        {route.view === "class" && (viewClass ? (
          <div className="page">
            <button className="backBtn" onClick={() => go("#/classes")}><ArrowLeft size={16} /> All classes</button>
            <div className="classHead">
              <span className="classCoverImg lg" style={{ background: viewClass.color }}>{viewClass.coverImg ? <img src={viewClass.coverImg} alt="" /> : <span className="coverInit">{viewClass.name.trim()[0]}</span>}</span>
              <div>
                <h1 className="pageTitle sm">{viewClass.name}</h1>
                <p className="sub">{[viewClass.subject, viewClass.instructor && `with ${viewClass.instructor}`].filter(Boolean).join(" · ")}</p>
                {viewClass.desc && <p className="classDesc">{viewClass.desc}</p>}
                <p className="mut small">{activeNotes.filter(n => n.classId === viewClass.id).length} notes · Updated {fmt(viewClass.updatedAt)}</p>
              </div>
              <span className="headActions">
                <button className="btnGhost" onClick={() => go(`#/edit-class/${viewClass.id}`)}><Pencil size={15} /> Edit</button>
                <button className="btnPrimary" onClick={() => go(`#/new?class=${viewClass.id}`)}><Plus size={16} /> New note</button>
              </span>
            </div>
            <div className="noteList">
              {activeNotes.filter(n => n.classId === viewClass.id).sort((a, b) => b.createdAt - a.createdAt).map(n => noteRow(n))}
              {activeNotes.filter(n => n.classId === viewClass.id).length === 0 && <Empty title="No notes in this class yet." action={<button className="btnPrimary" onClick={() => go(`#/new?class=${viewClass.id}`)}><Plus size={15} /> Add the first note</button>} />}
            </div>
          </div>
        ) : <Empty title="Class not found." action={<button className="btnPrimary" onClick={() => go("#/classes")}>All classes</button>} />)}

        {route.view === "library" && <LibraryPage notes={activeNotes} classes={classes} searchRef={searchRef} noteRow={noteRow} q={libQuery} setQ={setLibQuery} />}
        {route.view === "recent" && (
          <div className="page"><header className="pageHead"><h1 className="pageTitle">Recent notes</h1><p className="sub">Everything you’ve opened, newest first.</p></header>
            <div className="noteList">
              {recents.map(r => notes.find(n => n.id === r.id)).filter(n => n && !archived.includes(n.id)).map(n => noteRow(n))}
              {recents.length === 0 && <Empty title="Nothing opened yet." action={<button className="btnPrimary" onClick={() => go("#/library")}>Browse the Library</button>} />}
            </div>
            {recents.length > 0 && <button className="btnGhost" onClick={() => { setRecents([]); setToast("History cleared"); }}><Trash2 size={15} /> Clear history</button>}
          </div>)}
        {route.view === "bookmarks" && (
          <div className="page"><header className="pageHead"><h1 className="pageTitle">Bookmarks</h1><p className="sub">Notes you saved to revisit.</p></header>
            <div className="noteList">{activeNotes.filter(n => bookmarks.includes(n.id)).map(n => noteRow(n))}
              {bookmarks.length === 0 && <Empty title="No bookmarks yet." action={<button className="btnPrimary" onClick={() => go("#/library")}>Find something to save</button>} />}</div></div>)}
        {route.view === "archive" && (
          <div className="page"><header className="pageHead"><h1 className="pageTitle">Archive</h1><p className="sub">Notes you’ve put away. Restore them anytime.</p></header>
            <div className="noteList">{notes.filter(n => archived.includes(n.id)).map(n => (
              <div key={n.id} className="archRow">{noteRow(n)}
                <button className="btnGhost sm" onClick={() => { toggle(setArchived, archived, n.id); setToast("Restored to library"); }}><RotateCcw size={14} /> Restore</button></div>))}
              {archived.length === 0 && <Empty title="Archive is empty." />}</div></div>)}

        {route.view === "new" && <NoteForm classes={classes} presetClass={route.query.get("class")} presetType={route.query.get("type")} onSave={(d) => saveNote(d)} onCancel={() => go("#/library")} />}
        {route.view === "edit-note" && editNoteObj && <NoteForm classes={classes} initial={{ ...editNoteObj, tags: (editNoteObj.tags || []).join(", "), body: (editNoteObj.body || []).join("\n") }} onSave={(d) => saveNote(d, editNoteObj)} onCancel={() => go(`#/read/${editNoteObj.id}`)} />}

        {!["home", "classes", "class", "library", "recent", "bookmarks", "archive", "read", "new", "new-class", "edit-class", "edit-note"].includes(route.view) && <Empty title="Page not found." action={<button className="btnPrimary" onClick={() => go("#/")}>Go home</button>} />}
      </main>

      <nav className="mobileNav">
        {[NAV[0], NAV[1], NAV[2], NAV[4]].map(([k, label, Icon]) =>
          <button key={k} className={activeNav === k ? "on" : ""} onClick={() => go(k === "home" ? "#/" : `#/${k}`)}><Icon size={19} /><span>{label.replace("My ", "")}</span></button>)}
        <button onClick={() => go("#/new")}><Plus size={19} /><span>New</span></button>
      </nav>

      {confirm && <div className="overlay" onClick={() => setConfirm(null)}><div className="dialog" onClick={e => e.stopPropagation()}>
        <h2>{confirm.title}</h2><p>{confirm.msg}</p>
        <div className="dialogActions"><button className="btnGhost" onClick={() => setConfirm(null)}>Cancel</button>
          <button className="btnDanger" onClick={() => { confirm.ok(); setConfirm(null); }}>Delete</button></div></div></div>}
      {toast && <div className="toast"><Check size={15} /> {toast}</div>}
    </div>
  );
}

function SectionHead({ title, linkLabel, onLink }) {
  return <div className="sectionHead"><h2>{title}</h2>{onLink && <button className="linkBtn" onClick={onLink}>{linkLabel}</button>}</div>;
}
function Empty({ title, action }) {
  return <div className="empty"><h3>{title}</h3>{action}</div>;
}
function ClassCard({ c, count, onOpen, mine }) {
  return <button className="classCard" onClick={onOpen}>
    <span className="classCoverImg" style={{ background: c.color }}>
      {c.coverImg ? <img src={c.coverImg} alt="" loading="lazy" /> : <span className="coverInit">{c.name.trim()[0]}</span>}
      <span className="coverCount">{count} note{count !== 1 && "s"}</span>
    </span>
    <span className="classCardBody">
      <span className="classCardName">{c.name}</span>
      <span className="classCardSub">{[c.subject, c.instructor && `with ${c.instructor}`].filter(Boolean).join(" · ") || `Updated ${fmt(c.updatedAt)}`}</span>
      {mine && <span className="pinTag yourCourse">Your course</span>}
      {c.pinned && <span className="pinTag"><Pin size={12} /> pinned</span>}
    </span>
  </button>;
}

function ClassesPage({ classes, notes, mineIds = [], onOpen, onNew, onEdit, onPin, onDelete }) {
  const [q, setQ] = useState("");
  const list = classes.filter(c => `${c.name} ${c.subject} ${c.instructor} ${c.desc}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="page">
      <header className="pageHead rowHead">
        <div><h1 className="pageTitle">My Classes</h1><p className="sub">Each class is its own collection of notes and materials.</p></div>
        <button className="btnPrimary" onClick={onNew}><Plus size={16} /> New class</button>
      </header>
      <label className="searchBox"><Search size={16} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search classes…" /></label>
      <div className="classGrid">
        {list.map(c => (
          <div key={c.id} className="classCardWrap">
            <ClassCard c={c} mine={mineIds.includes(c.id)} count={notes.filter(n => n.classId === c.id).length} onOpen={() => onOpen(c.id)} />
            <span className="cardTools">
              <button title={c.pinned ? "Unpin" : "Pin"} onClick={() => onPin(c)}>{c.pinned ? <PinOff size={15} /> : <Pin size={15} />}</button>
              <button title="Edit" onClick={() => onEdit(c)}><Pencil size={15} /></button>
              <button title="Delete" className="danger" onClick={() => onDelete(c)}><Trash2 size={15} /></button>
            </span>
          </div>))}
      </div>
      {list.length === 0 && <Empty title="No classes match your search." />}
    </div>
  );
}

function LibraryPage({ notes, classes, searchRef, noteRow, q, setQ }) {
  const [classF, setClassF] = useState("all");
  const [typeF, setTypeF] = useState("all");
  const [sort, setSort] = useState("added");
  const [mode, setMode] = useState("list");
  const list = notes.filter(n =>
    (classF === "all" || n.classId === classF) && (typeF === "all" || n.type === typeF) &&
    (`${n.title} ${n.desc} ${(n.tags || []).join(" ")} ${(n.body || []).join(" ")} ${classes.find(c => c.id === n.classId)?.name || ""}`.toLowerCase().includes(q.toLowerCase())));
  const sorted = [...list].sort((a, b) =>
    sort === "added" ? b.createdAt - a.createdAt : sort === "updated" ? b.modifiedAt - a.modifiedAt :
    sort === "title" ? a.title.localeCompare(b.title) : sort === "class" ? (a.classId < b.classId ? -1 : 1) : a.type.localeCompare(b.type));
  const types = ["all", ...new Set(notes.map(n => n.type))];
  return (
    <div className="page">
      <header className="pageHead rowHead">
        <div><h1 className="pageTitle">Library</h1><p className="sub">{notes.length} notes across {classes.length} classes. Press <kbd>⌘K</kbd> to search.</p></div>
        <span className="headBtns">
          <button className="btnGhost" onClick={() => {
            const a = document.createElement("a");
            a.href = URL.createObjectURL(new Blob([JSON.stringify(notes, null, 2)], { type: "application/json" }));
            a.download = "class-archive-notes.json"; a.click(); URL.revokeObjectURL(a.href);
          }}><FileDown size={15} /> Export</button>
          <button className="btnPrimary libNew" onClick={() => go("#/new")}><Plus size={16} /> New note</button>
        </span>
      </header>
      <div className="toolbar">
        <label className="searchBox grow"><Search size={16} /><input ref={searchRef} value={q} onChange={e => setQ(e.target.value)} placeholder="Search titles, summaries, tags, note text…" /></label>
        <select value={classF} onChange={e => setClassF(e.target.value)}><option value="all">All classes</option>{classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <select value={typeF} onChange={e => setTypeF(e.target.value)}>{types.map(t => <option key={t} value={t}>{t === "all" ? "All types" : t}</option>)}</select>
        <select value={sort} onChange={e => setSort(e.target.value)}>
          <option value="added">Recently added</option><option value="updated">Recently updated</option>
          <option value="title">Alphabetical</option><option value="class">By class</option><option value="type">By type</option>
        </select>
        <span className="seg">
          <button className={mode === "list" ? "on" : ""} title="Editorial list" onClick={() => setMode("list")}><Rows3 size={16} /></button>
          <button className={mode === "compact" ? "on" : ""} title="Compact list" onClick={() => setMode("compact")}><List size={16} /></button>
          <button className={mode === "grid" ? "on" : ""} title="Grid" onClick={() => setMode("grid")}><LayoutGrid size={16} /></button>
        </span>
      </div>
      <p className="mut small">{sorted.length} result{sorted.length !== 1 && "s"}</p>
      {sorted.length === 0 && <Empty title="No notes match." action={<button className="btnPrimary" onClick={() => go("#/new")}><Plus size={15} /> Add a note</button>} />}
      <div className={mode === "grid" ? "noteGrid" : "noteList"}>{sorted.map(n => noteRow(n, mode))}</div>
    </div>
  );
}

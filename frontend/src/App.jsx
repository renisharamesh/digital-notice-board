import { useEffect, useMemo, useState } from "react";
import { Link, NavLink, Route, Routes, useNavigate } from "react-router-dom";
import { api, dateLabel } from "./api";

const CATEGORIES = ["All", "General", "Events", "Academics", "Examination", "Placement", "Urgent"];

function Header({ admin, onLogout }) {
  return <nav className="navbar navbar-expand-lg navbar-dark app-navbar">
    <div className="container">
      <Link className="navbar-brand fw-bold" to="/"><i className="bi bi-megaphone-fill me-2"></i>Campus Notice Board</Link>
      <div className="d-flex align-items-center gap-3">
        <NavLink to="/" className="nav-link text-white">Home</NavLink>
        {admin ? <>
          <NavLink to="/admin" className="nav-link text-white">Dashboard</NavLink>
          <button className="btn btn-sm btn-outline-light" onClick={onLogout}>Logout</button>
        </> : <NavLink to="/login" className="btn btn-sm btn-light text-primary fw-semibold">Admin Login</NavLink>}
      </div>
    </div>
  </nav>;
}

function NoticeCard({ notice }) {
  const priorityClass = notice.priority === "Urgent" ? "danger" : notice.priority === "Important" ? "warning" : "success";
  return <article className="card notice-card h-100">
    <div className="card-body d-flex flex-column">
      <div className="d-flex justify-content-between align-items-center gap-2 mb-3">
        <span className="category-chip">{notice.category}</span>
        <span className={`badge text-bg-${priorityClass}`}>{notice.priority}</span>
      </div>
      <h5 className="card-title fw-bold">{notice.title}</h5>
      <p className="card-text notice-content flex-grow-1">{notice.content}</p>
      <div className="notice-meta pt-3 border-top">
        <span><i className="bi bi-calendar-event me-1"></i>{dateLabel(notice.publishDate)}</span>
        <span><i className="bi bi-hourglass-split me-1"></i>{notice.expiryDate ? `Until ${dateLabel(notice.expiryDate)}` : "No expiry"}</span>
      </div>
    </div>
  </article>;
}

function Home() {
  const [notices, setNotices] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (category !== "All") params.set("category", category);
    api(`/notices?${params.toString()}`)
      .then(data => { if (active) { setNotices(data); setError(""); } })
      .catch(err => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [search, category]);

  return <main>
    <section className="hero-section">
      <div className="container text-center">
        <span className="hero-eyebrow">STAY INFORMED • STAY CONNECTED</span>
        <h1>What's happening<br/><span>on campus?</span></h1>
        <p className="lead">All the latest announcements, events and important updates in one place.</p>
        <a href="#notices" className="btn btn-light btn-lg fw-semibold mt-2">Explore notices <i className="bi bi-arrow-down ms-2"></i></a>
      </div>
    </section>
    <section className="container py-5" id="notices">
      <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
        <div><p className="section-kicker mb-1">NOTICE UPDATES</p><h2 className="section-title mb-0">Latest notices</h2></div>
        <div className="text-secondary small">{notices.length} notice(s) found</div>
      </div>
      <div className="row g-3 mb-4">
        <div className="col-lg-6"><div className="input-group search-box">
          <span className="input-group-text"><i className="bi bi-search"></i></span>
          <input className="form-control" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search notices..." />
        </div></div>
        <div className="col-lg-6"><select className="form-select filter-select" value={category} onChange={e => setCategory(e.target.value)}>
          {CATEGORIES.map(item => <option key={item}>{item}</option>)}
        </select></div>
      </div>
      {error && <div className="alert alert-danger">{error}. Check that the backend and MongoDB are running.</div>}
      {loading ? <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>
        : notices.length ? <div className="row g-4">{notices.map(notice => <div className="col-md-6 col-xl-4" key={notice._id}><NoticeCard notice={notice}/></div>)}</div>
        : <div className="empty-state"><i className="bi bi-inbox"></i><h5>No notices found</h5><p>Try a different search or category.</p></div>}
    </section>
  </main>;
}

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  async function submit(e) {
    e.preventDefault(); setBusy(true); setError("");
    try {
      const result = await api("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
      localStorage.setItem("dnb_token", result.token);
      onLogin(result.admin); navigate("/admin");
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  return <div className="container auth-wrap">
    <div className="auth-card card border-0 shadow-sm">
      <div className="auth-icon"><i className="bi bi-shield-lock"></i></div>
      <h2 className="text-center fw-bold">Admin login</h2>
      <p className="text-secondary text-center mb-4">Sign in to manage campus announcements.</p>
      {error && <div className="alert alert-danger py-2">{error}</div>}
      <form onSubmit={submit}>
        <label className="form-label">Email address</label>
        <input className="form-control form-control-lg mb-3" type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="admin@example.com"/>
        <label className="form-label">Password</label>
        <input className="form-control form-control-lg mb-4" type="password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter password"/>
        <button className="btn btn-primary btn-lg w-100" disabled={busy}>{busy ? "Signing in..." : "Sign in"}</button>
      </form>
      <Link to="/" className="text-center mt-3 small text-decoration-none">← Back to notice board</Link>
    </div>
  </div>;
}

const blankNotice = { title: "", content: "", category: "General", priority: "Normal", publishDate: new Date().toISOString().slice(0,10), expiryDate: "" };

function NoticeForm({ initial, onSave, onCancel, busy }) {
  const [form, setForm] = useState(initial || blankNotice);
  const [error, setError] = useState("");
  function update(key, value) { setForm(old => ({ ...old, [key]: value })); }
  async function submit(e) {
    e.preventDefault(); setError("");
    if (form.expiryDate && form.publishDate && form.expiryDate < form.publishDate) {
      setError("Expiry date must be on or after the publish date."); return;
    }
    try { await onSave({ ...form, expiryDate: form.expiryDate || null }); }
    catch (err) { setError(err.message); }
  }
  return <div className="modal-backdrop-custom">
    <div className="form-modal card border-0 shadow-lg">
      <div className="d-flex justify-content-between align-items-center mb-3"><h4 className="fw-bold mb-0">{initial ? "Edit notice" : "Create notice"}</h4><button className="btn-close" onClick={onCancel}></button></div>
      {error && <div className="alert alert-danger py-2">{error}</div>}
      <form onSubmit={submit}>
        <label className="form-label">Notice title *</label>
        <input className="form-control mb-3" maxLength="120" required value={form.title} onChange={e => update("title",e.target.value)} placeholder="Enter a clear title"/>
        <label className="form-label">Description *</label>
        <textarea className="form-control mb-3" rows="5" maxLength="5000" required value={form.content} onChange={e => update("content",e.target.value)} placeholder="Write the full announcement..."/>
        <div className="row g-3">
          <div className="col-md-6"><label className="form-label">Category</label><select className="form-select" value={form.category} onChange={e => update("category",e.target.value)}>{CATEGORIES.slice(1).map(x => <option key={x}>{x}</option>)}</select></div>
          <div className="col-md-6"><label className="form-label">Priority</label><select className="form-select" value={form.priority} onChange={e => update("priority",e.target.value)}>{["Normal","Important","Urgent"].map(x => <option key={x}>{x}</option>)}</select></div>
          <div className="col-md-6"><label className="form-label">Publish date</label><input type="date" className="form-control" value={form.publishDate?.slice(0,10) || ""} onChange={e => update("publishDate",e.target.value)}/></div>
          <div className="col-md-6"><label className="form-label">Expiry date</label><input type="date" className="form-control" value={form.expiryDate?.slice(0,10) || ""} onChange={e => update("expiryDate",e.target.value)}/></div>
        </div>
        <div className="d-flex justify-content-end gap-2 mt-4"><button type="button" className="btn btn-outline-secondary" onClick={onCancel}>Cancel</button><button className="btn btn-primary" disabled={busy}>{busy ? "Saving..." : "Save notice"}</button></div>
      </form>
    </div>
  </div>;
}

function Admin({ admin }) {
  const [notices, setNotices] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  async function load() {
    try { setNotices(await api("/notices?all=true")); setError(""); }
    catch (err) { setError(err.message); }
  }
  useEffect(() => { load(); }, []);
  const filtered = useMemo(() => notices.filter(n => `${n.title} ${n.category}`.toLowerCase().includes(search.toLowerCase())), [notices, search]);

  async function save(data) {
    setBusy(true);
    try {
      const path = editing ? `/notices/${editing._id}` : "/notices";
      await api(path, { method: editing ? "PUT" : "POST", body: JSON.stringify(data) });
      setShowForm(false); setEditing(null); await load();
    } finally { setBusy(false); }
  }
  async function remove(id) {
    if (!window.confirm("Are you sure you want to delete this notice?")) return;
    try { await api(`/notices/${id}`, { method: "DELETE" }); await load(); }
    catch (err) { setError(err.message); }
  }
  return <main className="container py-5 admin-page">
    <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
      <div><p className="section-kicker mb-1">ADMINISTRATION</p><h2 className="section-title mb-1">Welcome, {admin?.name || "Admin"}</h2><p className="text-secondary mb-0">Manage your campus announcements.</p></div>
      <button className="btn btn-primary btn-lg" onClick={() => { setEditing(null); setShowForm(true); }}><i className="bi bi-plus-lg me-2"></i>Create notice</button>
    </div>
    {error && <div className="alert alert-danger">{error}</div>}
    <div className="row g-3 mb-4">
      <div className="col-sm-6 col-lg-4"><div className="stat-card"><span>Total notices</span><strong>{notices.length}</strong><i className="bi bi-megaphone"></i></div></div>
      <div className="col-sm-6 col-lg-4"><div className="stat-card"><span>Active notices</span><strong>{notices.filter(n => !n.expiryDate || new Date(n.expiryDate) >= new Date()).length}</strong><i className="bi bi-broadcast"></i></div></div>
    </div>
    <div className="card border-0 shadow-sm">
      <div className="card-header bg-white border-0 p-3 d-flex flex-wrap justify-content-between gap-2"><h5 className="fw-bold mb-0 align-self-center">All notices</h5><input className="form-control table-search" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)}/></div>
      <div className="table-responsive"><table className="table align-middle mb-0">
        <thead><tr><th>Notice</th><th>Category</th><th>Published</th><th>Expires</th><th className="text-end">Actions</th></tr></thead>
        <tbody>{filtered.map(n => <tr key={n._id}><td><div className="fw-semibold">{n.title}</div><small className="text-secondary">{n.priority} priority</small></td><td><span className="category-chip">{n.category}</span></td><td>{dateLabel(n.publishDate)}</td><td>{dateLabel(n.expiryDate)}</td><td className="text-end text-nowrap"><button className="btn btn-sm btn-outline-primary me-2" onClick={() => { setEditing(n); setShowForm(true); }}><i className="bi bi-pencil"></i></button><button className="btn btn-sm btn-outline-danger" onClick={() => remove(n._id)}><i className="bi bi-trash"></i></button></td></tr>)}
        {!filtered.length && <tr><td colSpan="5" className="text-center py-4 text-secondary">No notices to display.</td></tr>}</tbody>
      </table></div>
    </div>
    {showForm && <NoticeForm initial={editing ? { ...editing, publishDate: editing.publishDate?.slice(0,10), expiryDate: editing.expiryDate?.slice(0,10) || "" } : null} onSave={save} onCancel={() => { setShowForm(false); setEditing(null); }} busy={busy}/>}
  </main>;
}

export default function App() {
  const [admin, setAdmin] = useState(null);
  const [checked, setChecked] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    const token = localStorage.getItem("dnb_token");
    if (!token) { setChecked(true); return; }
    api("/auth/me").then(data => setAdmin(data.admin)).catch(() => localStorage.removeItem("dnb_token")).finally(() => setChecked(true));
  }, []);
  function logout() { localStorage.removeItem("dnb_token"); setAdmin(null); navigate("/"); }
  if (!checked) return <div className="app-loading"><div className="spinner-border text-primary"></div></div>;
  return <><Header admin={admin} onLogout={logout}/>
    <Routes>
      <Route path="/" element={<Home/>}/>
      <Route path="/login" element={admin ? <Admin admin={admin}/> : <Login onLogin={setAdmin}/>}/>
      <Route path="/admin" element={admin ? <Admin admin={admin}/> : <Login onLogin={setAdmin}/>}/>
      <Route path="*" element={<Home/>}/>
    </Routes>
    <footer className="app-footer"><div className="container d-flex flex-wrap justify-content-between gap-2"><span>© {new Date().getFullYear()} Campus Notice Board</span><span>Built with React • Express • MongoDB</span></div></footer>
  </>;
}

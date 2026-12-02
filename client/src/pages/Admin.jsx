import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Pencil, PlusCircle, Send, Trash2 } from 'lucide-react';
import api, { CATEGORIES, DEPARTMENTS, errMsg } from '../services/api';
import { Empty, Loading, Stat, fmt } from '../components/ui';

const Badge = ({ s }) => <span className={`text-xs px-2 py-0.5 rounded-full ${s === 'published' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{s}</span>;
const Table = ({ heads, children }) => (
  <div className="card !p-0 overflow-x-auto"><table className="w-full text-sm text-left">
    <thead className="bg-gray-50 text-gray-500"><tr>{heads.map((h) => <th key={h} className="px-4 py-3 font-medium">{h}</th>)}</tr></thead>
    <tbody className="divide-y divide-gray-100">{children}</tbody></table></div>
);
const audience = (n) => (n.targetAudience === 'all' ? 'All students' : n.targetAudience === 'department' ? n.targetDepartment : `Year ${n.targetYear}`);

export function AdminDashboard() {
  const [d, setD] = useState(null);
  useEffect(() => { api.get('/dashboard/admin').then((r) => setD(r.data)); }, []);
  if (!d) return <Loading />;
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between"><h1 className="text-2xl font-semibold">Admin Dashboard</h1>
        <Link to="/admin/notices/new" className="btn"><PlusCircle size={16} />Create Notice</Link></div>
      <div className="grid sm:grid-cols-4 gap-4"><Stat label="Total Notices" v={d.total} /><Stat label="Published" v={d.published} /><Stat label="Drafts" v={d.draft} /><Stat label="Students" v={d.students} /></div>
      <h2 className="font-semibold">Recent Notices</h2>
      {d.recent.length ? <Table heads={['Title', 'Category', 'Status', 'Created']}>
        {d.recent.map((n) => <tr key={n._id}><td className="px-4 py-3">{n.title}</td><td className="px-4 py-3">{n.category}</td><td className="px-4 py-3"><Badge s={n.status} /></td><td className="px-4 py-3">{fmt(n.createdAt)}</td></tr>)}
      </Table> : <Empty />}
    </div>
  );
}

export function ManageNotices() {
  const [list, setList] = useState(null); const [msg, setMsg] = useState('');
  const load = () => api.get('/notices').then((r) => setList(r.data));
  useEffect(() => { load(); }, []);
  const act = async (fn, ok) => { try { await fn(); setMsg(ok); load(); } catch (e) { setMsg(errMsg(e)); } };
  if (!list) return <Loading />;
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between"><h1 className="text-2xl font-semibold">Manage Notices</h1>
        <Link to="/admin/notices/new" className="btn"><PlusCircle size={16} />Create Notice</Link></div>
      {msg && <p className="text-sm text-blue-900 bg-blue-50 rounded-lg px-3 py-2">{msg}</p>}
      {list.length ? <Table heads={['Title', 'Category', 'Audience', 'Status', 'Expires', 'Actions']}>
        {list.map((n) => (
          <tr key={n._id}>
            <td className="px-4 py-3 font-medium">{n.title}{n.priority === 'important' && <span className="ml-2 text-xs text-red-600">★</span>}</td>
            <td className="px-4 py-3">{n.category}</td><td className="px-4 py-3">{audience(n)}</td>
            <td className="px-4 py-3"><Badge s={n.status} /></td><td className="px-4 py-3">{n.expiresAt ? fmt(n.expiresAt) : '-'}</td>
            <td className="px-4 py-3 flex gap-1">
              <Link to={`/admin/notices/${n._id}/edit`} className="btn-o"><Pencil size={14} />Edit</Link>
              {n.status === 'draft' && <button className="btn-o" onClick={() => act(() => api.put(`/notices/${n._id}/publish`), 'Notice published and students notified')}><Send size={14} />Publish</button>}
              <button className="btn-o text-red-600" onClick={() => confirm('Delete this notice?') && act(() => api.delete('/notices/' + n._id), 'Notice deleted')}><Trash2 size={14} /></button>
            </td>
          </tr>
        ))}
      </Table> : <Empty text="No notices yet. Create your first one." />}
    </div>
  );
}
const L = ({ t, children }) => <label className="block text-sm"><span className="text-gray-600">{t}</span>{children}</label>;
export function NoticeForm() {
  const { id } = useParams(); const nav = useNavigate();
  const [f, setF] = useState({ title: '', description: '', category: 'General', priority: 'normal', status: 'published', targetAudience: 'all', targetDepartment: 'CSE', targetYear: '1', expiresAt: '' });
  const [file, setFile] = useState(null); const [err, setErr] = useState(''); const [ready, setReady] = useState(!id);
  useEffect(() => {
    if (id) api.get('/notices/' + id).then(({ data: n }) => {
      setF((p) => ({ ...p, ...n, targetDepartment: n.targetDepartment || 'CSE', targetYear: String(n.targetYear || 1), expiresAt: n.expiresAt ? n.expiresAt.slice(0, 10) : '' })); setReady(true);
    });
  }, [id]);
  const ch = (e) => setF({ ...f, [e.target.name]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    ['title', 'description', 'category', 'priority', 'status', 'targetAudience', 'targetDepartment', 'targetYear', 'expiresAt'].forEach((k) => fd.append(k, f[k]));
    if (file) fd.append('attachment', file);
    try { id ? await api.put('/notices/' + id, fd) : await api.post('/notices', fd); nav('/admin/notices'); } catch (x) { setErr(errMsg(x)); }
  };
  if (!ready) return <Loading />;
  return (
    <form onSubmit={submit} className="card space-y-3 max-w-2xl">
      <h1 className="text-2xl font-semibold">{id ? 'Edit Notice' : 'Create Notice'}</h1>
      {err && <p className="text-red-600 text-sm">{err}</p>}
      <L t="Title"><input className="input" name="title" value={f.title} onChange={ch} required /></L>
      <L t="Description"><textarea className="input" rows={5} name="description" value={f.description} onChange={ch} required /></L>
      <div className="grid sm:grid-cols-3 gap-3">
        <L t="Category"><select className="input" name="category" value={f.category} onChange={ch}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></L>
        <L t="Priority"><select className="input" name="priority" value={f.priority} onChange={ch}><option value="normal">Normal</option><option value="important">Important</option></select></L>
        <L t="Status"><select className="input" name="status" value={f.status} onChange={ch}><option value="published">Published</option><option value="draft">Draft</option></select></L>
      </div>
      <div className="grid sm:grid-cols-3 gap-3">
        <L t="Target audience"><select className="input" name="targetAudience" value={f.targetAudience} onChange={ch}><option value="all">All students</option><option value="department">Specific department</option><option value="year">Specific year</option></select></L>
        {f.targetAudience === 'department' && <L t="Department"><select className="input" name="targetDepartment" value={f.targetDepartment} onChange={ch}>{DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}</select></L>}
        {f.targetAudience === 'year' && <L t="Year"><select className="input" name="targetYear" value={f.targetYear} onChange={ch}>{[1, 2, 3, 4].map((y) => <option key={y} value={y}>Year {y}</option>)}</select></L>}
        <L t="Expiry date (optional)"><input className="input" type="date" name="expiresAt" value={f.expiresAt} onChange={ch} /></L>
      </div>
      <L t={`PDF attachment (optional)${f.attachment ? ` — current: ${f.attachment}` : ''}`}><input className="input" type="file" accept="application/pdf" onChange={(e) => setFile(e.target.files[0])} /></L>
      <div className="flex gap-2"><button className="btn">{id ? 'Save changes' : 'Create notice'}</button><Link to="/admin/notices" className="btn-o">Cancel</Link></div>
    </form>
  );
}

export function Students() {
  const [list, setList] = useState(null);
  useEffect(() => { api.get('/students').then((r) => setList(r.data)); }, []);
  if (!list) return <Loading />;
  return (
    <div className="space-y-4"><h1 className="text-2xl font-semibold">Registered Students ({list.length})</h1>
      {list.length ? <Table heads={['Name', 'Email', 'Register No.', 'Department', 'Year']}>
        {list.map((s) => <tr key={s._id}><td className="px-4 py-3">{s.name}</td><td className="px-4 py-3">{s.email}</td><td className="px-4 py-3">{s.registerNumber}</td><td className="px-4 py-3">{s.department}</td><td className="px-4 py-3">{s.year}</td></tr>)}
      </Table> : <Empty text="No students registered yet." />}
    </div>
  );
}

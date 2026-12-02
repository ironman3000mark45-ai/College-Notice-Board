import { useEffect, useState } from 'react';
import { Link, useNavigate, useOutletContext, useParams, useSearchParams } from 'react-router-dom';
import { Download, Search, CheckCheck, Star } from 'lucide-react';
import api, { CATEGORIES, errMsg } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Empty, Loading, NoticeCard, Stat, fmt } from '../components/ui';

export function StudentDashboard() {
  const { user } = useAuth(); const nav = useNavigate();
  const [d, setD] = useState(null); const [q, setQ] = useState('');
  useEffect(() => { api.get('/dashboard/student').then((r) => setD(r.data)); }, []);
  if (!d) return <Loading />;
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Welcome, {user.name}</h1>
      <div className="grid sm:grid-cols-3 gap-4"><Stat label="Available Notices" v={d.total} /><Stat label="Important Notices" v={d.important} /><Stat label="Unread Notifications" v={d.unread} /></div>
      <form onSubmit={(e) => { e.preventDefault(); nav('/student/notices?q=' + encodeURIComponent(q)); }} className="flex gap-2">
        <input className="input" placeholder="Search notices by title" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn"><Search size={16} />Search</button>
      </form>
      <div className="flex flex-wrap gap-2"><Link className="btn-o" to="/student/notices?priority=important"><Star size={14} />Important</Link>{CATEGORIES.map((c) => <Link key={c} className="btn-o" to={`/student/notices?category=${c}`}>{c}</Link>)}</div>
      <h2 className="font-semibold">Recent Notices</h2>
      <div className="space-y-3">{d.recent.length ? d.recent.map((n) => <NoticeCard key={n._id} n={n} />) : <Empty text="No notices available for you yet." />}</div>
    </div>
  );
}

export function Notices({ base = '/student/notices', asAdmin = false }) {
  const [sp, setSp] = useSearchParams();
  const q = sp.get('q') || '', category = sp.get('category') || '', important = sp.get('priority') === 'important';
  const [list, setList] = useState(null);
  useEffect(() => {
    setList(null);
    api.get('/notices', { params: { q, category, priority: important ? 'important' : undefined, view: asAdmin ? 'student' : undefined } }).then((r) => setList(r.data));
  }, [q, category, important]);
  const set = (k, v) => { const n = new URLSearchParams(sp); v ? n.set(k, v) : n.delete(k); setSp(n); };
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">All Notices</h1>
      {asAdmin && <p className="text-sm text-gray-500">Student view: published, non-expired notices (all audiences).</p>}
      <input className="input" placeholder="Search by title" value={q} onChange={(e) => set('q', e.target.value)} />
      <div className="flex flex-wrap gap-2">
        {['', ...CATEGORIES].map((c) => <button key={c} onClick={() => set('category', c)} className={`btn-o ${category === c ? '!bg-blue-900 !text-white' : ''}`}>{c || 'All'}</button>)}
        <button onClick={() => set('priority', important ? '' : 'important')} className={`btn-o ${important ? '!bg-red-600 !text-white !border-red-600' : ''}`}><Star size={14} />Important</button>
      </div>
      {!list ? <Loading /> : list.length ? <div className="space-y-3">{list.map((n) => <NoticeCard key={n._id} n={n} base={base} />)}</div> : <Empty text="No notices found." />}
    </div>
  );
}

export function NoticeDetails({ base = '/student/notices' }) {
  const { id } = useParams(); const [n, setN] = useState(null); const [err, setErr] = useState('');
  useEffect(() => { api.get('/notices/' + id).then((r) => setN(r.data)).catch((e) => setErr(errMsg(e))); }, [id]);
  if (err) return <p className="text-red-600">{err}</p>;
  if (!n) return <Loading />;
  return (
    <div className="card space-y-3">
      <Link to={base} className="text-sm text-blue-900 underline">&larr; Back to notices</Link>
      <div className="flex gap-2 items-center flex-wrap">
        <span className="text-xs bg-blue-100 text-blue-900 px-2 py-0.5 rounded-full">{n.category}</span>
        {n.priority === 'important' && <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full">Important</span>}
      </div>
      <h1 className="text-2xl font-semibold">{n.title}</h1>
      <p className="text-sm text-gray-500">Posted {fmt(n.createdAt)} by {n.createdBy?.name || 'Admin'}{n.expiresAt && ` · Expires ${fmt(n.expiresAt)}`}</p>
      <p className="whitespace-pre-wrap">{n.description}</p>
      {n.attachment && <a className="btn" href={`/uploads/${n.attachment}`} target="_blank" rel="noreferrer" download><Download size={16} />Download attachment</a>}
    </div>
  );
}

export function Notifications() {
  const { refresh } = useOutletContext(); const nav = useNavigate();
  const [list, setList] = useState(null);
  const load = () => api.get('/notifications').then((r) => { setList(r.data.notifications); refresh(); });
  useEffect(() => { load(); }, []);
  const open = async (n) => { await api.put(`/notifications/${n._id}/read`); nav('/student/notices/' + n.relatedNotice); };
  const readAll = async () => { await api.put('/notifications/read-all'); load(); };
  if (!list) return <Loading />;
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between"><h1 className="text-2xl font-semibold">Notifications</h1>
        <button className="btn-o" onClick={readAll}><CheckCheck size={16} />Mark all as read</button></div>
      {list.length ? list.map((n) => (
        <div key={n._id} onClick={() => open(n)} className={`card cursor-pointer ${n.isRead ? '' : 'border-l-4 border-l-blue-900 bg-blue-50'}`}>
          <p className={n.isRead ? '' : 'font-semibold'}>{n.message}</p><p className="text-xs text-gray-400">{fmt(n.createdAt)}</p>
        </div>
      )) : <Empty text="No notifications." />}
    </div>
  );
}

export function Profile() {
  const { user } = useAuth();
  const rows = [['Name', user.name], ['Email', user.email], ['Register Number', user.registerNumber], ['Department', user.department], ['Year', user.year]];
  return (
    <div className="card max-w-md"><h1 className="text-2xl font-semibold mb-4">My Profile</h1>
      {rows.map(([k, v]) => <div key={k} className="flex justify-between py-2 border-b border-gray-100 text-sm"><span className="text-gray-500">{k}</span><span>{v}</span></div>)}
    </div>
  );
}

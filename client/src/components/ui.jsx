import { Link } from 'react-router-dom';
import { Paperclip, Star } from 'lucide-react';
export const fmt = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
export const Stat = ({ label, v }) => (
  <div className="card"><p className="text-sm text-gray-500">{label}</p><p className="text-3xl font-semibold text-blue-900">{v}</p></div>
);
export const Empty = ({ text = 'Nothing to show yet.' }) => <div className="card text-center text-gray-500">{text}</div>;
export const Loading = () => <p className="text-gray-500">Loading...</p>;
export const NoticeCard = ({ n, base = '/student/notices' }) => (
  <Link to={`${base}/${n._id}`} className="card block hover:border-blue-900 transition">
    <div className="flex items-center gap-2 mb-1 flex-wrap">
      <span className="text-xs bg-blue-100 text-blue-900 px-2 py-0.5 rounded-full">{n.category}</span>
      {n.priority === 'important' && <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full inline-flex items-center gap-1"><Star size={12} />Important</span>}
      {n.attachment && <Paperclip size={14} className="text-gray-400" />}
      <span className="text-xs text-gray-400 ml-auto">{fmt(n.createdAt)}</span>
    </div>
    <h3 className="font-semibold">{n.title}</h3>
    <p className="text-sm text-gray-600 line-clamp-2">{n.description}</p>
  </Link>
);

import { useCallback, useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate, Link } from 'react-router-dom';
import { Bell, Eye, FileText, LayoutDashboard, LogOut, PlusCircle, User, Users, GraduationCap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [unread, setUnread] = useState(0);
  const admin = user.role === 'admin';
  const refresh = useCallback(() => {
    if (!admin) api.get('/notifications').then((r) => setUnread(r.data.unread)).catch(() => {});
  }, [admin]);
  useEffect(refresh, [loc.pathname, refresh]);
  const links = admin
    ? [['/admin', 'Dashboard', LayoutDashboard], ['/admin/notices', 'Manage Notices', FileText], ['/admin/notices/new', 'Create Notice', PlusCircle], ['/admin/students', 'Students', Users], ['/admin/view', 'Student View', Eye]]
    : [['/student', 'Dashboard', LayoutDashboard], ['/student/notices', 'All Notices', FileText], ['/student/notifications', 'Notifications', Bell], ['/student/profile', 'Profile', User]];
  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      <aside className="bg-blue-900 text-white md:w-60 p-4 flex md:flex-col gap-1 overflow-x-auto md:min-h-screen">
        <div className="hidden md:flex items-center gap-2 font-semibold mb-6"><GraduationCap />Notice Board</div>
        {links.map(([to, label, Icon]) => (
          <NavLink key={to} to={to} end className={({ isActive }) => `flex items-center gap-2 px-3 py-2 rounded-lg text-sm whitespace-nowrap ${isActive ? 'bg-white/20' : 'hover:bg-white/10'}`}>
            <Icon size={18} />{label}
          </NavLink>
        ))}
        <button onClick={() => { logout(); nav('/login'); }} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm hover:bg-white/10 md:mt-auto cursor-pointer"><LogOut size={18} />Logout</button>
      </aside>
      <div className="flex-1 min-w-0">
        <header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-end gap-4">
          {!admin && (
            <Link to="/student/notifications" className="relative">
              <Bell size={22} className="text-blue-900" />
              {unread > 0 && <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs rounded-full min-w-5 h-5 flex items-center justify-center px-1">{unread}</span>}
            </Link>
          )}
          <span className="text-sm">{user.name} <span className="text-gray-400">({user.role})</span></span>
        </header>
        <main className="p-6 max-w-5xl"><Outlet context={{ refresh }} /></main>
      </div>
    </div>
  );
}

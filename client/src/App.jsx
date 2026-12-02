import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import DashboardLayout from './layouts/DashboardLayout';
import { Login, Register } from './pages/Auth';
import { StudentDashboard, Notices, NoticeDetails, Notifications, Profile } from './pages/Student';
import { AdminDashboard, ManageNotices, NoticeForm, Students } from './pages/Admin';

const home = (u) => (u ? (u.role === 'admin' ? '/admin' : '/student') : '/login');
function Guard({ role }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="p-8">Loading...</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to={home(user)} replace />;
  return <DashboardLayout />;
}
function Public({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="p-8">Loading...</p>;
  return user ? <Navigate to={home(user)} replace /> : children;
}
export default function App() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={<Public><Login /></Public>} />
      <Route path="/register" element={<Public><Register /></Public>} />
      <Route path="/student" element={<Guard role="student" />}>
        <Route index element={<StudentDashboard />} />
        <Route path="notices" element={<Notices />} />
        <Route path="notices/:id" element={<NoticeDetails />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="profile" element={<Profile />} />
      </Route>
      <Route path="/admin" element={<Guard role="admin" />}>
        <Route index element={<AdminDashboard />} />
        <Route path="notices" element={<ManageNotices />} />
        <Route path="notices/new" element={<NoticeForm />} />
        <Route path="notices/:id/edit" element={<NoticeForm />} />
        <Route path="students" element={<Students />} />
        <Route path="view" element={<Notices base="/admin/view" asAdmin />} />
        <Route path="view/:id" element={<NoticeDetails base="/admin/view" />} />
      </Route>
      <Route path="*" element={<Navigate to={home(user)} replace />} />
    </Routes>
  );
}

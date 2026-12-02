import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { DEPARTMENTS, errMsg } from '../services/api';

const Shell = ({ title, children }) => (
  <div className="min-h-screen flex items-center justify-center p-4">
    <div className="card w-full max-w-md shadow-sm">
      <div className="flex items-center gap-2 text-blue-900 mb-4"><GraduationCap /><b>College Notice Board</b></div>
      <h1 className="text-xl font-semibold mb-4">{title}</h1>{children}
    </div>
  </div>
);
const useForm = (init) => { const [f, s] = useState(init); return [f, (e) => s({ ...f, [e.target.name]: e.target.value })]; };
const go = (u) => (u.role === 'admin' ? '/admin' : '/student');

export function Login() {
  const { login } = useAuth(); const nav = useNavigate();
  const [f, ch] = useForm({ email: '', password: '' }); const [err, setErr] = useState('');
  const submit = async (e) => { e.preventDefault(); try { nav(go(await login(f.email, f.password))); } catch (x) { setErr(errMsg(x)); } };
  return (
    <Shell title="Login"><form onSubmit={submit} className="space-y-3">
      {err && <p className="text-red-600 text-sm">{err}</p>}
      <input className="input" name="email" type="email" placeholder="Email" required onChange={ch} />
      <input className="input" name="password" type="password" placeholder="Password" required onChange={ch} />
      <button className="btn w-full justify-center">Login</button>
      <p className="text-sm text-center">New student? <Link className="text-blue-900 underline" to="/register">Register</Link></p>
    </form></Shell>
  );
}

export function Register() {
  const { register } = useAuth(); const nav = useNavigate();
  const [f, ch] = useForm({ name: '', email: '', registerNumber: '', department: 'CSE', year: '1', password: '' }); const [err, setErr] = useState('');
  const submit = async (e) => { e.preventDefault(); try { nav(go(await register(f))); } catch (x) { setErr(errMsg(x)); } };
  return (
    <Shell title="Student Registration"><form onSubmit={submit} className="space-y-3">
      {err && <p className="text-red-600 text-sm">{err}</p>}
      <input className="input" name="name" placeholder="Full name" required onChange={ch} />
      <input className="input" name="email" type="email" placeholder="Email" required onChange={ch} />
      <input className="input" name="registerNumber" placeholder="Register number" required onChange={ch} />
      <div className="flex gap-2">
        <select className="input" name="department" onChange={ch}>{DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}</select>
        <select className="input" name="year" onChange={ch}>{[1, 2, 3, 4].map((y) => <option key={y} value={y}>Year {y}</option>)}</select>
      </div>
      <input className="input" name="password" type="password" placeholder="Password (min 6 chars)" minLength={6} required onChange={ch} />
      <button className="btn w-full justify-center">Register</button>
      <p className="text-sm text-center">Already registered? <Link className="text-blue-900 underline" to="/login">Login</Link></p>
    </form></Shell>
  );
}

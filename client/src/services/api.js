import axios from 'axios';
const api = axios.create({ baseURL: '/api' });
api.interceptors.request.use((c) => {
  const t = localStorage.getItem('token');
  if (t) c.headers.Authorization = `Bearer ${t}`;
  return c;
});
export default api;
export const CATEGORIES = ['General', 'Academics', 'Examinations', 'Events', 'Placements', 'Holidays', 'Scholarships', 'Sports'];
export const DEPARTMENTS = ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL'];
export const errMsg = (e) => e.response?.data?.message || 'Something went wrong';

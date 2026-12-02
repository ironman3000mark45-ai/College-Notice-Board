import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
const sign = (u) => ({
  token: jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: '7d' }),
  user: { _id: u._id, name: u.name, email: u.email, role: u.role, registerNumber: u.registerNumber, department: u.department, year: u.year },
});
export const register = async (req, res) => {
  const { name, email, password, registerNumber, department, year } = req.body;
  if (!name || !email || !password || !registerNumber || !department || !year)
    return res.status(400).json({ message: 'All fields are required' });
  if (password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });
  if (await User.findOne({ $or: [{ email: email.toLowerCase() }, { registerNumber }] }))
    return res.status(400).json({ message: 'Email or register number already registered' });
  const u = await User.create({ name, email, password, registerNumber, department, year: Number(year), role: 'student' });
  res.status(201).json(sign(u));
};
export const login = async (req, res) => {
  const { email, password } = req.body;
  const u = await User.findOne({ email: (email || '').toLowerCase() });
  if (!u || !(await bcrypt.compare(password || '', u.password)))
    return res.status(401).json({ message: 'Invalid email or password' });
  res.json(sign(u));
};
export const me = (req, res) => res.json(req.user);

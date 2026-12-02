import Notice from '../models/Notice.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';

// Filter for what a student is allowed to see
export const visible = (u) => ({
  status: 'published',
  $and: [
    { $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }] },
    { $or: [{ targetAudience: 'all' }, { targetAudience: 'department', targetDepartment: u.department }, { targetAudience: 'year', targetYear: u.year }] },
  ],
});

// Create a notification for every targeted student
export const notify = async (n) => {
  const q = { role: 'student' };
  if (n.targetAudience === 'department') q.department = n.targetDepartment;
  if (n.targetAudience === 'year') q.year = n.targetYear;
  const users = await User.find(q).select('_id');
  await Notification.insertMany(users.map((u) => ({
    recipient: u._id, title: n.title, relatedNotice: n._id,
    message: `New ${n.category} notice${n.priority === 'important' ? ' (Important)' : ''}: ${n.title}`,
  })));
};

const fields = (b, file) => {
  const aud = b.targetAudience || 'all';
  const d = {
    title: b.title, description: b.description, category: b.category,
    priority: b.priority || 'normal', status: b.status || 'draft', targetAudience: aud,
    targetDepartment: aud === 'department' ? b.targetDepartment : undefined,
    targetYear: aud === 'year' ? Number(b.targetYear) : undefined,
    expiresAt: b.expiresAt || null,
  };
  if (file) d.attachment = file.filename;
  return d;
};

export const getNotices = async (req, res) => {
  const { q, category, status, priority, view } = req.query;
  const admin = req.user.role === 'admin';
  const f = admin ? {} : visible(req.user);
  if (admin && status) f.status = status;
  if (admin && view === 'student') { // admin previewing as a student: published + not expired
    f.status = 'published';
    f.$or = [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }];
  }
  if (priority) f.priority = priority;
  if (q) f.title = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  if (category) f.category = category;
  res.json(await Notice.find(f).sort({ createdAt: -1 }));
};

export const getNotice = async (req, res) => {
  const f = { _id: req.params.id, ...(req.user.role === 'admin' ? {} : visible(req.user)) };
  const n = await Notice.findOne(f).populate('createdBy', 'name');
  if (!n) return res.status(404).json({ message: 'Notice not found' });
  res.json(n);
};

export const createNotice = async (req, res) => {
  const n = await Notice.create({ ...fields(req.body, req.file), createdBy: req.user._id });
  if (n.status === 'published') await notify(n);
  res.status(201).json(n);
};

export const updateNotice = async (req, res) => {
  const n = await Notice.findById(req.params.id);
  if (!n) return res.status(404).json({ message: 'Notice not found' });
  const was = n.status;
  n.set(fields(req.body, req.file));
  await n.save();
  if (was === 'draft' && n.status === 'published') await notify(n);
  res.json(n);
};

export const publishNotice = async (req, res) => {
  const n = await Notice.findById(req.params.id);
  if (!n) return res.status(404).json({ message: 'Notice not found' });
  if (n.status === 'published') return res.status(400).json({ message: 'Already published' });
  n.status = 'published';
  await n.save();
  await notify(n);
  res.json(n);
};

export const deleteNotice = async (req, res) => {
  const n = await Notice.findByIdAndDelete(req.params.id);
  if (!n) return res.status(404).json({ message: 'Notice not found' });
  await Notification.deleteMany({ relatedNotice: n._id });
  res.json({ message: 'Notice deleted' });
};

import Notice from '../models/Notice.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { visible } from './noticeController.js';

export const getStudents = async (req, res) =>
  res.json(await User.find({ role: 'student' }).select('-password').sort({ createdAt: -1 }));

export const getNotifications = async (req, res) => {
  const notifications = await Notification.find({ recipient: req.user._id }).sort({ createdAt: -1 });
  res.json({ notifications, unread: notifications.filter((n) => !n.isRead).length });
};
export const markRead = async (req, res) => {
  await Notification.updateOne({ _id: req.params.id, recipient: req.user._id }, { isRead: true });
  res.json({ message: 'Marked as read' });
};
export const markAllRead = async (req, res) => {
  await Notification.updateMany({ recipient: req.user._id, isRead: false }, { isRead: true });
  res.json({ message: 'All marked as read' });
};

export const adminStats = async (req, res) => {
  const [total, published, draft, students, recent] = await Promise.all([
    Notice.countDocuments(), Notice.countDocuments({ status: 'published' }), Notice.countDocuments({ status: 'draft' }),
    User.countDocuments({ role: 'student' }), Notice.find().sort({ createdAt: -1 }).limit(5),
  ]);
  res.json({ total, published, draft, students, recent });
};

export const studentInfo = async (req, res) => {
  const f = visible(req.user);
  const [total, important, recent, unread] = await Promise.all([
    Notice.countDocuments(f), Notice.countDocuments({ ...f, priority: 'important' }),
    Notice.find(f).sort({ createdAt: -1 }).limit(5), Notification.countDocuments({ recipient: req.user._id, isRead: false }),
  ]);
  res.json({ total, important, recent, unread });
};

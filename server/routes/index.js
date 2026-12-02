import { Router } from 'express';
import { protect, adminOnly } from '../middleware/auth.js';
import upload from '../middleware/upload.js';
import * as a from '../controllers/authController.js';
import * as n from '../controllers/noticeController.js';
import * as m from '../controllers/miscController.js';

const r = Router();
r.post('/auth/register', a.register);
r.post('/auth/login', a.login);
r.get('/auth/me', protect, a.me);

r.get('/notices', protect, n.getNotices);
r.get('/notices/:id', protect, n.getNotice);
r.post('/notices', protect, adminOnly, upload.single('attachment'), n.createNotice);
r.put('/notices/:id', protect, adminOnly, upload.single('attachment'), n.updateNotice);
r.put('/notices/:id/publish', protect, adminOnly, n.publishNotice);
r.delete('/notices/:id', protect, adminOnly, n.deleteNotice);

r.get('/students', protect, adminOnly, m.getStudents);
r.get('/notifications', protect, m.getNotifications);
r.put('/notifications/read-all', protect, m.markAllRead);
r.put('/notifications/:id/read', protect, m.markRead);
r.get('/dashboard/admin', protect, adminOnly, m.adminStats);
r.get('/dashboard/student', protect, m.studentInfo);
export default r;

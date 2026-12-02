import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Notice from '../models/Notice.js';
import { notify } from '../controllers/noticeController.js';

await connectDB();
let admin = await User.findOne({ role: 'admin' });
if (!admin) admin = await User.create({ name: 'Admin', email: 'admin@college.edu', password: 'admin123', role: 'admin' });
if (!(await User.findOne({ email: 'student@college.edu' })))
  await User.create({ name: 'Demo Student', email: 'student@college.edu', password: 'student123', registerNumber: 'REG001', department: 'CSE', year: 2 });
if (!(await Notice.countDocuments())) {
  const exp = new Date(Date.now() + 30 * 864e5);
  const samples = [
    ['Mid-Semester Exam Timetable', 'The mid-semester examinations begin next Monday. Check the department board for room allocation.', 'Examinations', 'important', 'all'],
    ['Campus Placement Drive', 'A leading IT company will visit the campus. Eligible final-year students should register with the placement cell.', 'Placements', 'important', 'year', undefined, 4],
    ['CSE Department Hackathon', 'A 24-hour hackathon is being organised for CSE students. Teams of up to 4 may participate.', 'Events', 'normal', 'department', 'CSE'],
    ['Winter Break Holidays', 'The college will remain closed for winter break from 24 December to 2 January.', 'Holidays', 'normal', 'all'],
    ['Merit Scholarship Applications', 'Applications for merit scholarships are open until the end of the month.', 'Scholarships', 'normal', 'all'],
  ];
  for (const [title, description, category, priority, targetAudience, targetDepartment, targetYear] of samples) {
    const n = await Notice.create({ title, description, category, priority, targetAudience, targetDepartment, targetYear, status: 'published', createdBy: admin._id, expiresAt: exp });
    await notify(n);
  }
  await Notice.create({ title: 'Draft: Sports Day Plan', description: 'Draft schedule for annual sports day.', category: 'Sports', createdBy: admin._id });
}
console.log('Seed complete.\nAdmin:   admin@college.edu / admin123\nStudent: student@college.edu / student123');
await mongoose.disconnect();

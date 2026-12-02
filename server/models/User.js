import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
const stu = function () { return this.role === 'student'; };
const s = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6 },
  role: { type: String, enum: ['student', 'admin'], default: 'student' },
  registerNumber: { type: String, required: stu, unique: true, sparse: true },
  department: { type: String, required: stu },
  year: { type: Number, required: stu, min: 1, max: 4 },
  createdAt: { type: Date, default: Date.now },
});
s.pre('save', async function () {
  if (this.isModified('password')) this.password = await bcrypt.hash(this.password, 10);
});
export default mongoose.model('User', s);

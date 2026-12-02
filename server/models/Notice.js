import mongoose from 'mongoose';
export const CATEGORIES = ['General', 'Academics', 'Examinations', 'Events', 'Placements', 'Holidays', 'Scholarships', 'Sports'];
const s = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  category: { type: String, enum: CATEGORIES, default: 'General' },
  attachment: String,
  priority: { type: String, enum: ['normal', 'important'], default: 'normal' },
  status: { type: String, enum: ['draft', 'published'], default: 'draft' },
  targetAudience: { type: String, enum: ['all', 'department', 'year'], default: 'all' },
  targetDepartment: String,
  targetYear: { type: Number, min: 1, max: 4 },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  expiresAt: Date,
  createdAt: { type: Date, default: Date.now },
});
export default mongoose.model('Notice', s);

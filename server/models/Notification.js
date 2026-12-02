import mongoose from 'mongoose';
export default mongoose.model('Notification', new mongoose.Schema({
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: String,
  message: String,
  relatedNotice: { type: mongoose.Schema.Types.ObjectId, ref: 'Notice' },
  isRead: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
}));

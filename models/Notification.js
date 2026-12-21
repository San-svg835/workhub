import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  type: {
    type: String,
    enum: [
      'booking_confirmed',
      'booking_cancelled',
      'waitlist_joined',
      'waitlist_position',
      'waitlist_offer',
      'waitlist_expired',
      'workshop_approved',
      'workshop_rejected',
      'workshop_cancelled',
      'workshop_updated',
      'deadline_reminder',
      'system'
    ],
    default: 'system'
  },
  title: { type: String, required: true, trim: true },
  message: { type: String, required: true, trim: true },
  link: { type: String, trim: true, default: '' },
  isRead: { type: Boolean, default: false, index: true },
  metadata: { type: mongoose.Schema.Types.Mixed, default: {} }
}, { timestamps: true });

notificationSchema.index({ userId: 1, isRead: 1, createdAt: -1 });

export default mongoose.model('Notification', notificationSchema);

import mongoose from 'mongoose';

const waitlistSchema = new mongoose.Schema({
  workshopId: { type: mongoose.Schema.Types.ObjectId, ref: 'Workshop', required: true, index: true },
  attendeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  status: {
    type: String,
    enum: ['waiting', 'offered', 'accepted', 'expired', 'removed'],
    default: 'waiting',
    index: true
  },
  offeredAt: { type: Date },
  expiresAt: { type: Date },
  acceptedAt: { type: Date }
}, { timestamps: true });

waitlistSchema.index(
  { workshopId: 1, attendeeId: 1 },
  { unique: true, partialFilterExpression: { status: { $in: ['waiting', 'offered'] } } }
);
waitlistSchema.index({ workshopId: 1, status: 1, createdAt: 1 });

export default mongoose.model('Waitlist', waitlistSchema);

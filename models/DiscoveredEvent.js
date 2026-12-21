import mongoose from 'mongoose';

const discoveredEventSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, trim: true, default: '' },
  organizer: { type: String, trim: true, default: '' },
  category: { type: String, trim: true, default: 'Developer Conferences', index: true },
  startDate: { type: Date, required: true, index: true },
  endDate: { type: Date },
  venue: { type: String, trim: true, default: '' },
  city: { type: String, trim: true, default: 'Bengaluru', index: true },
  mode: { type: String, enum: ['Online', 'Offline', 'Hybrid'], default: 'Offline' },
  price: { type: String, trim: true, default: 'Free' },
  imageUrl: { type: String, trim: true, default: '' },
  sourceName: { type: String, required: true, trim: true, index: true },
  sourceUrl: { type: String, required: true, trim: true },
  externalRegistrationUrl: { type: String, required: true, trim: true },
  externalEventId: { type: String, trim: true, default: '' },
  normalizedKey: { type: String, required: true, unique: true, index: true },
  lastSyncedAt: { type: Date, default: Date.now },
  approvalStatus: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending',
    index: true
  },
  eventStatus: {
    type: String,
    enum: ['upcoming', 'expired', 'cancelled'],
    default: 'upcoming',
    index: true
  },
  tags: [{ type: String, trim: true }]
}, { timestamps: true });

discoveredEventSchema.index({ sourceName: 1, externalEventId: 1 });
discoveredEventSchema.index({ title: 'text', organizer: 'text', category: 'text', city: 'text' });

export default mongoose.model('DiscoveredEvent', discoveredEventSchema);

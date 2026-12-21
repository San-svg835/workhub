import mongoose from 'mongoose';

const eventSyncLogSchema = new mongoose.Schema({
  sourceName: { type: String, required: true, trim: true },
  triggerType: { type: String, enum: ['manual', 'scheduled'], default: 'manual' },
  triggeredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status: { type: String, enum: ['success', 'partial', 'failed'], required: true },
  fetchedCount: { type: Number, default: 0 },
  insertedCount: { type: Number, default: 0 },
  updatedCount: { type: Number, default: 0 },
  skippedCount: { type: Number, default: 0 },
  expiredCount: { type: Number, default: 0 },
  errorMessage: { type: String, default: '' },
  durationMs: { type: Number, default: 0 },
  startedAt: { type: Date, default: Date.now },
  completedAt: { type: Date }
}, { timestamps: true });

export default mongoose.model('EventSyncLog', eventSyncLogSchema);

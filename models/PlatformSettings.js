import mongoose from 'mongoose';

const platformSettingsSchema = new mongoose.Schema({
  key: { type: String, unique: true, default: 'default' },
  requireHostVerification: { type: Boolean, default: false },
  requireWorkshopApproval: { type: Boolean, default: true },
  syncCronExpression: { type: String, default: '0 */6 * * *' },
  syncEnabled: { type: Boolean, default: true },
  waitlistOfferMinutes: { type: Number, default: 15, min: 5, max: 1440 },
  categories: [{ type: String, trim: true }]
}, { timestamps: true });

export default mongoose.model('PlatformSettings', platformSettingsSchema);

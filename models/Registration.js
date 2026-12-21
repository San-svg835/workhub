import mongoose from 'mongoose';

const registrationSchema = new mongoose.Schema({
  registrationId: { type: String, required: true, unique: true, index: true },
  attendeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  workshopId: { type: mongoose.Schema.Types.ObjectId, ref: 'Workshop', required: true, index: true },
  fullName: { type: String, required: true, trim: true },
  email: { type: String, required: true, lowercase: true, trim: true },
  phone: { type: String, required: true, trim: true },
  college: { type: String, trim: true, default: '' },
  department: { type: String, trim: true, default: 'Other' },
  designation: { type: String, trim: true, default: 'Student' },
  yearOfStudy: { type: String, trim: true, default: '' },
  preferredMode: { type: String, enum: ['Online', 'Offline', 'Hybrid'], required: true },
  specialRequirements: { type: String, default: '', trim: true },
  registrationStatus: { type: String, enum: ['confirmed', 'cancelled'], default: 'confirmed', index: true },
  cancelledAt: { type: Date },
  cancellationReason: { type: String, trim: true, default: '' },
  checkedIn: { type: Boolean, default: false },
  checkedInAt: { type: Date }
}, { timestamps: true });

registrationSchema.index(
  { workshopId: 1, attendeeId: 1 },
  { unique: true, partialFilterExpression: { registrationStatus: 'confirmed' } }
);
registrationSchema.index(
  { workshopId: 1, email: 1 },
  { unique: true, partialFilterExpression: { registrationStatus: 'confirmed' } }
);

export default mongoose.model('Registration', registrationSchema);

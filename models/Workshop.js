import mongoose from 'mongoose';

export const WORKSHOP_CATEGORIES = [
  'Artificial Intelligence',
  'Machine Learning',
  'Full Stack Development',
  'Web Development',
  'Cloud Computing',
  'Cybersecurity',
  'Data Science',
  'UI/UX',
  'Software Engineering',
  'Hackathons',
  'Developer Conferences'
];

export const WORKSHOP_STATUSES = [
  'Draft',
  'Pending Approval',
  'Published',
  'Registration Closed',
  'Fully Booked',
  'Completed',
  'Cancelled'
];

const workshopSchema = new mongoose.Schema({
  hostId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 160 },
  description: { type: String, required: true, trim: true, maxlength: 5000 },
  category: { type: String, required: true, trim: true, index: true },
  instructor: { type: String, required: true, trim: true },
  organizer: { type: String, required: true, trim: true },
  image: { type: String, default: '' },
  startDate: { type: Date, required: true, index: true },
  endDate: { type: Date, required: true },
  duration: { type: String, trim: true, default: '' },
  mode: { type: String, enum: ['Online', 'Offline', 'Hybrid'], required: true, index: true },
  venue: { type: String, required: true, trim: true },
  city: { type: String, required: true, trim: true, default: 'Bengaluru', index: true },
  fee: { type: Number, required: true, min: 0, default: 0 },
  capacity: { type: Number, required: true, min: 1 },
  availableSeats: { type: Number, required: true, min: 0 },
  confirmedBookings: { type: Number, default: 0, min: 0 },
  cancelledBookings: { type: Number, default: 0, min: 0 },
  registrationOpenDate: { type: Date, required: true },
  registrationCloseDate: { type: Date, required: true },
  cancellationPolicy: {
    type: String,
    trim: true,
    default: 'Free cancellation up to 24 hours before the workshop start time.'
  },
  contactEmail: { type: String, trim: true, default: '' },
  contactPhone: { type: String, trim: true, default: '' },
  tags: [{ type: String, trim: true }],
  status: {
    type: String,
    enum: WORKSHOP_STATUSES,
    default: 'Draft',
    index: true
  },
  adminNotes: { type: String, trim: true, default: '' },
  isTrending: { type: Boolean, default: false },
  reportedCount: { type: Number, default: 0 }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

workshopSchema.virtual('occupancyPercentage').get(function () {
  if (!this.capacity) return 0;
  return Math.round(((this.confirmedBookings || 0) / this.capacity) * 100);
});

workshopSchema.virtual('availabilityStatus').get(function () {
  const now = new Date();
  if (this.status === 'Cancelled') return 'CANCELLED';
  if (this.status === 'Completed') return 'COMPLETED';
  if (this.status === 'Registration Closed' || (this.registrationCloseDate && now > this.registrationCloseDate)) {
    return 'REGISTRATION CLOSED';
  }
  if (this.registrationOpenDate && now < this.registrationOpenDate) {
    return 'COMING SOON';
  }
  if (this.availableSeats <= 0 || this.status === 'Fully Booked') {
    return 'FULLY BOOKED';
  }
  const pctRemaining = (this.availableSeats / this.capacity) * 100;
  if (pctRemaining <= 20) return 'FEW SEATS LEFT';
  return 'OPEN';
});

workshopSchema.index({ title: 'text', description: 'text', category: 'text', instructor: 'text', organizer: 'text', tags: 'text' });
workshopSchema.index({ status: 1, startDate: 1, city: 1 });

export default mongoose.model('Workshop', workshopSchema);

import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  phone: { type: String, trim: true, default: '' },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['attendee', 'host', 'admin'], required: true, index: true },
  accountStatus: {
    type: String,
    enum: ['active', 'pending', 'suspended', 'rejected'],
    default: 'active',
    index: true
  },
  organization: { type: String, trim: true, default: '' },
  organizationType: { type: String, trim: true, default: '' },
  department: { type: String, trim: true, default: '' },
  yearOfStudy: { type: String, trim: true, default: '' },
  designation: { type: String, trim: true, default: '' },
  hostingExperience: { type: String, trim: true, default: '' },
  city: { type: String, trim: true, default: 'Bengaluru' },
  bio: { type: String, trim: true, default: '', maxlength: 500 },
  lastLoginAt: { type: Date }
}, { timestamps: true });

userSchema.methods.toSafeJSON = function () {
  const obj = this.toObject();
  delete obj.passwordHash;
  return obj;
};

export default mongoose.model('User', userSchema);

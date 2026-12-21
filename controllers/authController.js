import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import User from '../models/User.js';
import PlatformSettings from '../models/PlatformSettings.js';

function signToken(user) {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

function setAuthCookie(res, token) {
  res.cookie('wh_token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
}

export const attendeeRegisterSchema = z.object({
  name: z.string().trim().min(2, 'Full name is required'),
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  phone: z.string().trim().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'),
  password: z.string().min(8, 'Password must be at least 8 characters').regex(/^(?=.*[A-Za-z])(?=.*\d).+$/, 'Password must include letters and numbers'),
  confirmPassword: z.string(),
  organization: z.string().trim().min(2, 'College or organization is required'),
  department: z.string().trim().min(1, 'Department is required'),
  yearOfStudy: z.string().trim().optional().default('')
}).refine(d => d.password === d.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword']
});

export const hostRegisterSchema = z.object({
  name: z.string().trim().min(2, 'Full name is required'),
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  phone: z.string().trim().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'),
  password: z.string().min(8, 'Password must be at least 8 characters').regex(/^(?=.*[A-Za-z])(?=.*\d).+$/, 'Password must include letters and numbers'),
  confirmPassword: z.string().optional(),
  organization: z.string().trim().min(2, 'Organization or institution is required'),
  organizationType: z.string().trim().min(2, 'Organization type is required'),
  designation: z.string().trim().min(2, 'Professional designation is required'),
  hostingExperience: z.string().trim().optional().default('')
}).refine(d => !d.confirmPassword || d.password === d.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword']
});

export const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
  expectedRole: z.enum(['attendee', 'host', 'admin']).optional()
});

export async function registerAttendee(req, res) {
  const { name, email, phone, password, organization, department, yearOfStudy } = req.body;
  const existing = await User.exists({ email });
  if (existing) {
    return res.status(409).json({ message: 'An account with this email already exists' });
  }
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    name,
    email,
    phone,
    passwordHash,
    role: 'attendee',
    accountStatus: 'active',
    organization,
    department,
    yearOfStudy: yearOfStudy || '',
    designation: 'Student'
  });
  const token = signToken(user);
  setAuthCookie(res, token);
  res.status(201).json({ token, user: user.toSafeJSON(), message: 'Attendee account created successfully' });
}

export async function registerHost(req, res) {
  const { name, email, phone, password, organization, organizationType, designation, hostingExperience } = req.body;
  const existing = await User.exists({ email });
  if (existing) {
    return res.status(409).json({ message: 'An account with this email already exists' });
  }
  const settings = await PlatformSettings.findOne({ key: 'default' });
  const accountStatus = settings?.requireHostVerification ? 'pending' : 'active';
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    name,
    email,
    phone,
    passwordHash,
    role: 'host',
    accountStatus,
    organization,
    organizationType,
    designation,
    hostingExperience: hostingExperience || ''
  });
  const token = signToken(user);
  setAuthCookie(res, token);
  res.status(201).json({
    token,
    user: user.toSafeJSON(),
    message: accountStatus === 'pending'
      ? 'Host account created and submitted for admin verification'
      : 'Host account created successfully'
  });
}

export async function login(req, res) {
  const { email, password, expectedRole } = req.body;
  const user = await User.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }
  if (expectedRole && user.role !== expectedRole) {
    return res.status(403).json({
      message: `This portal is for ${expectedRole}s only. Please use the ${user.role} login portal.`
    });
  }
  if (user.accountStatus === 'suspended') {
    return res.status(403).json({ message: 'Your account has been suspended by an administrator.' });
  }
  if (user.accountStatus === 'rejected') {
    return res.status(403).json({ message: 'Your host application was not approved.' });
  }
  user.lastLoginAt = new Date();
  await user.save();

  const token = signToken(user);
  setAuthCookie(res, token);
  res.json({ token, user: user.toSafeJSON() });
}

export async function logout(req, res) {
  res.clearCookie('wh_token', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production'
  });
  res.json({ message: 'Logged out successfully' });
}

export async function me(req, res) {
  res.json({ user: req.user });
}

export async function updateProfile(req, res) {
  const allowed = ['name', 'phone', 'organization', 'organizationType', 'department', 'yearOfStudy', 'designation', 'hostingExperience', 'city', 'bio'];
  const updates = {};
  for (const key of allowed) {
    if (req.body[key] !== undefined) {
      updates[key] = typeof req.body[key] === 'string' ? req.body[key].trim() : req.body[key];
    }
  }
  const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true }).select('-passwordHash');
  res.json({ user, message: 'Profile updated successfully' });
}

export async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword || newPassword.length < 8) {
    return res.status(400).json({ message: 'Current password and a new password (min 8 chars) are required' });
  }
  const user = await User.findById(req.user._id);
  const valid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!valid) {
    return res.status(400).json({ message: 'Current password is incorrect' });
  }
  user.passwordHash = await bcrypt.hash(newPassword, 12);
  await user.save();
  res.json({ message: 'Password updated successfully' });
}

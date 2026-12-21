import User from '../models/User.js';
import Workshop, { WORKSHOP_CATEGORIES } from '../models/Workshop.js';
import Registration from '../models/Registration.js';
import DiscoveredEvent from '../models/DiscoveredEvent.js';
import EventSyncLog from '../models/EventSyncLog.js';
import PlatformSettings from '../models/PlatformSettings.js';
import { createNotification } from '../services/notification/notificationService.js';
import { syncExternalEvents } from '../services/discovery/discoveryService.js';
import { startSchedulers } from '../services/discovery/syncScheduler.js';

export async function listUsers(req, res) {
  const { role, status, search } = req.query;
  const query = {};
  if (role && role !== 'all') query.role = role;
  if (status && status !== 'all') query.accountStatus = status;
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { organization: { $regex: search, $options: 'i' } }
    ];
  }
  const users = await User.find(query).select('-passwordHash').sort({ createdAt: -1 });
  res.json({ users });
}

export async function updateUserStatus(req, res) {
  const { accountStatus } = req.body;
  if (!['active', 'pending', 'suspended', 'rejected'].includes(accountStatus)) {
    return res.status(400).json({ message: 'Invalid account status' });
  }
  const user = await User.findById(req.params.id).select('-passwordHash');
  if (!user) return res.status(404).json({ message: 'User not found' });
  if (user.role === 'admin') return res.status(400).json({ message: 'Cannot change admin account status' });

  user.accountStatus = accountStatus;
  await user.save();

  await createNotification({
    userId: user._id,
    type: 'system',
    title: 'Account Status Updated',
    message: `Your WorkshopHub account status is now: ${accountStatus}.`,
    emailTo: user.email
  });

  res.json({ user, message: `User status updated to ${accountStatus}` });
}

export async function listAdminWorkshops(req, res) {
  const { status, search, reportedOnly } = req.query;
  const query = {};
  if (status && status !== 'All') query.status = status;
  if (reportedOnly === 'true') query.reportedCount = { $gt: 0 };
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { organizer: { $regex: search, $options: 'i' } }
    ];
  }
  const workshops = await Workshop.find(query).populate('hostId', 'name email organization').sort({ createdAt: -1 });
  res.json({ workshops });
}

export async function reviewWorkshop(req, res) {
  const { action, adminNotes = '' } = req.body;
  const workshop = await Workshop.findById(req.params.id);
  if (!workshop) return res.status(404).json({ message: 'Workshop not found' });

  if (action === 'approve') {
    workshop.status = workshop.availableSeats > 0 ? 'Published' : 'Fully Booked';
    workshop.adminNotes = adminNotes;
    await workshop.save();
    await createNotification({
      userId: workshop.hostId,
      type: 'workshop_approved',
      title: 'Workshop Approved!',
      message: `Your workshop "${workshop.title}" has been approved and is now live on WorkshopHub.`,
      link: `/host/workshops/${workshop._id}`
    });
  } else if (action === 'reject') {
    workshop.status = 'Draft';
    workshop.adminNotes = adminNotes || 'Returned to draft by administrator';
    await workshop.save();
    await createNotification({
      userId: workshop.hostId,
      type: 'workshop_rejected',
      title: 'Workshop Needs Changes',
      message: `Your workshop "${workshop.title}" was returned to draft. Note: ${workshop.adminNotes}`,
      link: `/host/workshops/${workshop._id}/edit`
    });
  } else if (action === 'clear-reports') {
    workshop.reportedCount = 0;
    await workshop.save();
  } else {
    return res.status(400).json({ message: 'Invalid review action' });
  }

  res.json({ workshop, message: `Workshop ${action} completed` });
}

export async function listAllRegistrations(req, res) {
  const { search, status } = req.query;
  const query = {};
  if (status && status !== 'All') query.registrationStatus = status;
  if (search) {
    query.$or = [
      { fullName: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { registrationId: { $regex: search, $options: 'i' } }
    ];
  }
  const registrations = await Registration.find(query)
    .populate('workshopId', 'title startDate city')
    .sort({ createdAt: -1 })
    .limit(200);
  res.json({ registrations });
}

export async function listDiscoveredEvents(req, res) {
  const { approvalStatus, eventStatus, search } = req.query;
  const query = {};
  if (approvalStatus && approvalStatus !== 'all') query.approvalStatus = approvalStatus;
  if (eventStatus && eventStatus !== 'all') query.eventStatus = eventStatus;
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { organizer: { $regex: search, $options: 'i' } },
      { sourceName: { $regex: search, $options: 'i' } }
    ];
  }
  const events = await DiscoveredEvent.find(query).sort({ createdAt: -1 });
  res.json({ events });
}

export async function updateDiscoveredEvent(req, res) {
  const event = await DiscoveredEvent.findById(req.params.id);
  if (!event) return res.status(404).json({ message: 'Discovered event not found' });

  const allowed = ['title', 'description', 'organizer', 'category', 'startDate', 'endDate', 'venue', 'city', 'mode', 'price', 'imageUrl', 'approvalStatus', 'eventStatus'];
  for (const key of allowed) {
    if (req.body[key] !== undefined) event[key] = req.body[key];
  }
  await event.save();
  res.json({ event, message: 'Discovered event updated' });
}

export async function deleteDiscoveredEvent(req, res) {
  const event = await DiscoveredEvent.findByIdAndDelete(req.params.id);
  if (!event) return res.status(404).json({ message: 'Discovered event not found' });
  res.json({ message: 'Discovered event deleted' });
}

export async function triggerSync(req, res) {
  const log = await syncExternalEvents({ triggerType: 'manual', triggeredBy: req.user._id });
  res.json({ log, message: 'Synchronization completed' });
}

export async function listSyncLogs(req, res) {
  const logs = await EventSyncLog.find().populate('triggeredBy', 'name email').sort({ createdAt: -1 }).limit(30);
  res.json({ logs });
}

export async function getSettings(req, res) {
  let settings = await PlatformSettings.findOne({ key: 'default' });
  if (!settings) {
    settings = await PlatformSettings.create({
      key: 'default',
      categories: WORKSHOP_CATEGORIES
    });
  }
  res.json({ settings });
}

export async function updateSettings(req, res) {
  const allowed = ['requireHostVerification', 'requireWorkshopApproval', 'syncCronExpression', 'syncEnabled', 'waitlistOfferMinutes', 'categories'];
  const updates = {};
  for (const key of allowed) {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  }
  const settings = await PlatformSettings.findOneAndUpdate(
    { key: 'default' },
    { $set: updates },
    { new: true, upsert: true }
  );
  await startSchedulers();
  res.json({ settings, message: 'Platform settings updated' });
}

import Registration from '../models/Registration.js';
import Workshop from '../models/Workshop.js';
import { bookWorkshopSeat, cancelBooking } from '../services/booking/bookingService.js';

export async function createRegistration(req, res) {
  const { workshopId, ...details } = req.body;
  const { registration, workshop } = await bookWorkshopSeat({
    attendee: req.user,
    workshopId,
    details
  });
  res.status(201).json({
    registration,
    workshop,
    message: 'Workshop seat booked successfully'
  });
}

export async function listMyRegistrations(req, res) {
  const registrations = await Registration.find({ attendeeId: req.user._id })
    .populate('workshopId')
    .sort({ createdAt: -1 });
  res.json({ registrations });
}

export async function getRegistration(req, res) {
  const registration = await Registration.findById(req.params.id).populate('workshopId');
  if (!registration) return res.status(404).json({ message: 'Registration not found' });

  const isOwner = registration.attendeeId.equals(req.user._id);
  const isHost = registration.workshopId?.hostId?.equals(req.user._id);
  if (!isOwner && !isHost && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied' });
  }
  res.json({ registration });
}

export async function cancelMyRegistration(req, res) {
  const { registration, workshop } = await cancelBooking({
    registrationId: req.params.id,
    attendeeId: req.user._id,
    reason: req.body?.reason
  });
  res.json({ registration, workshop, message: 'Booking cancelled and seat restored' });
}

export async function verifyRegistration(req, res) {
  const registration = await Registration.findOne({ registrationId: req.params.registrationId }).populate('workshopId');
  if (!registration) return res.status(404).json({ message: 'Registration not found' });

  const isHost = registration.workshopId?.hostId?.equals(req.user._id);
  if (!isHost && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied' });
  }
  if (registration.registrationStatus === 'cancelled') {
    return res.status(410).json({ message: 'This ticket has been cancelled' });
  }
  res.json({ registration });
}

export async function checkInRegistration(req, res) {
  const registration = await Registration.findOne({ registrationId: req.params.registrationId }).populate('workshopId');
  if (!registration) return res.status(404).json({ message: 'Registration not found' });

  const isHost = registration.workshopId?.hostId?.equals(req.user._id);
  if (!isHost && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied' });
  }
  if (registration.registrationStatus === 'cancelled') {
    return res.status(400).json({ message: 'Cannot check in a cancelled ticket' });
  }
  registration.checkedIn = true;
  registration.checkedInAt = new Date();
  await registration.save();
  res.json({ registration, message: 'Participant checked in' });
}

export async function listHostParticipants(req, res) {
  const { workshopId, department, status, search } = req.query;
  const hostWorkshops = await Workshop.find({ hostId: req.user._id }).select('_id');
  const allowedIds = hostWorkshops.map(w => w._id);

  const query = { workshopId: { $in: allowedIds } };
  if (workshopId && allowedIds.some(id => String(id) === workshopId)) {
    query.workshopId = workshopId;
  }
  if (department && department !== 'All') query.department = department;
  if (status && status !== 'All') query.registrationStatus = status;
  if (search) {
    query.$or = [
      { fullName: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { registrationId: { $regex: search, $options: 'i' } }
    ];
  }

  const registrations = await Registration.find(query)
    .populate('workshopId', 'title startDate city mode')
    .sort({ createdAt: -1 });
  res.json({ registrations });
}

export async function exportHostParticipantsCSV(req, res) {
  const { workshopId } = req.query;
  const hostWorkshops = await Workshop.find({ hostId: req.user._id }).select('_id');
  const allowedIds = hostWorkshops.map(w => w._id);

  const query = { workshopId: { $in: allowedIds } };
  if (workshopId && allowedIds.some(id => String(id) === workshopId)) {
    query.workshopId = workshopId;
  }

  const registrations = await Registration.find(query).populate('workshopId', 'title startDate').sort({ createdAt: -1 });
  const escape = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const headers = ['Registration ID', 'Workshop', 'Full Name', 'Email', 'Phone', 'College/Org', 'Department', 'Designation', 'Mode', 'Status', 'Booked At'];
  const rows = registrations.map(r => [
    r.registrationId,
    r.workshopId?.title || '',
    r.fullName,
    r.email,
    r.phone,
    r.college,
    r.department,
    r.designation,
    r.preferredMode,
    r.registrationStatus,
    new Date(r.createdAt).toISOString()
  ].map(escape).join(','));

  const csv = [headers.join(','), ...rows].join('\n');
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="workshophub-participants.csv"');
  res.send(csv);
}

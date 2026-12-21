import mongoose from 'mongoose';
import Workshop, { WORKSHOP_CATEGORIES } from '../models/Workshop.js';
import Registration from '../models/Registration.js';
import DiscoveredEvent from '../models/DiscoveredEvent.js';
import Waitlist from '../models/Waitlist.js';
import PlatformSettings from '../models/PlatformSettings.js';
import { createNotification } from '../services/notification/notificationService.js';
import { emitWorkshopSeatUpdate, emitToAdmins } from '../sockets/socketServer.js';

export async function getHomeFeed(req, res) {
  const now = new Date();
  const publicFilter = {
    status: { $in: ['Published', 'Fully Booked'] },
    endDate: { $gte: now }
  };

  const [
    upcoming,
    trending,
    freeWorkshops,
    bengaluruWorkshops,
    onlineWorkshops,
    recentlyDiscovered,
    categoryCounts,
    totalWorkshops,
    totalConfirmed
  ] = await Promise.all([
    Workshop.find(publicFilter).sort({ startDate: 1 }).limit(6),
    Workshop.find({ ...publicFilter, $or: [{ isTrending: true }, { confirmedBookings: { $gt: 0 } }] })
      .sort({ confirmedBookings: -1, startDate: 1 })
      .limit(6),
    Workshop.find({ ...publicFilter, fee: 0 }).sort({ startDate: 1 }).limit(6),
    Workshop.find({ ...publicFilter, city: { $regex: 'bengaluru|bangalore', $options: 'i' } })
      .sort({ startDate: 1 })
      .limit(6),
    Workshop.find({ ...publicFilter, mode: { $in: ['Online', 'Hybrid'] } }).sort({ startDate: 1 }).limit(6),
    DiscoveredEvent.find({ approvalStatus: 'approved', eventStatus: 'upcoming', startDate: { $gte: now } })
      .sort({ lastSyncedAt: -1, startDate: 1 })
      .limit(6),
    Workshop.aggregate([
      { $match: publicFilter },
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]),
    Workshop.countDocuments({ status: { $in: ['Published', 'Fully Booked', 'Completed'] } }),
    Registration.countDocuments({ registrationStatus: 'confirmed' })
  ]);

  res.json({
    upcoming,
    trending,
    freeWorkshops,
    bengaluruWorkshops,
    onlineWorkshops,
    recentlyDiscovered,
    categories: WORKSHOP_CATEGORIES.map(name => ({
      name,
      count: categoryCounts.find(c => c._id === name)?.count || 0
    })),
    stats: {
      totalWorkshops,
      totalRegistrations: totalConfirmed,
      discoveredEvents: await DiscoveredEvent.countDocuments({ approvalStatus: 'approved', eventStatus: 'upcoming' })
    }
  });
}

export async function listWorkshops(req, res) {
  const {
    search,
    category,
    city,
    mode,
    price,
    dateRange,
    startDate,
    endDate,
    sort = 'date',
    page = 1,
    limit = 9,
    includeDiscovered = 'false'
  } = req.query;

  const query = { status: { $in: ['Published', 'Fully Booked', 'Registration Closed'] } };

  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { organizer: { $regex: search, $options: 'i' } },
      { instructor: { $regex: search, $options: 'i' } },
      { category: { $regex: search, $options: 'i' } },
      { tags: { $regex: search, $options: 'i' } }
    ];
  }
  if (category && category !== 'All') query.category = category;
  if (city && city !== 'All') query.city = { $regex: city, $options: 'i' };
  if (mode && mode !== 'All') query.mode = mode;
  if (price === 'free') query.fee = 0;
  if (price === 'paid') query.fee = { $gt: 0 };

  const now = new Date();
  if (dateRange === 'upcoming') {
    query.startDate = { $gte: now };
  } else if (dateRange === 'this-week') {
    const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    query.startDate = { $gte: now, $lte: nextWeek };
  } else if (dateRange === 'this-month') {
    const nextMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    query.startDate = { $gte: now, $lte: nextMonth };
  } else if (startDate || endDate) {
    query.startDate = {};
    if (startDate) query.startDate.$gte = new Date(startDate);
    if (endDate) query.startDate.$lte = new Date(endDate);
  }

  const sortMap = {
    date: { startDate: 1 },
    'fee-asc': { fee: 1, startDate: 1 },
    'fee-desc': { fee: -1, startDate: 1 },
    trending: { confirmedBookings: -1, startDate: 1 },
    seats: { availableSeats: -1, startDate: 1 }
  };

  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.min(30, Math.max(1, Number(limit)));
  const skip = (pageNum - 1) * limitNum;

  const [workshops, total] = await Promise.all([
    Workshop.find(query).sort(sortMap[sort] || sortMap.date).skip(skip).limit(limitNum),
    Workshop.countDocuments(query)
  ]);

  let discoveredEvents = [];
  if (includeDiscovered === 'true') {
    const discQuery = { approvalStatus: 'approved', eventStatus: 'upcoming', startDate: { $gte: now } };
    if (search) {
      discQuery.$or = [
        { title: { $regex: search, $options: 'i' } },
        { organizer: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } }
      ];
    }
    if (category && category !== 'All') discQuery.category = category;
    if (city && city !== 'All') discQuery.city = { $regex: city, $options: 'i' };
    if (mode && mode !== 'All') discQuery.mode = mode;
    discoveredEvents = await DiscoveredEvent.find(discQuery).sort({ startDate: 1 }).limit(12);
  }

  res.json({
    workshops,
    discoveredEvents,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      pages: Math.ceil(total / limitNum)
    }
  });
}

export async function getWorkshop(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid workshop ID' });
  }
  const workshop = await Workshop.findById(req.params.id).populate('hostId', 'name organization designation city');
  if (!workshop) {
    return res.status(404).json({ message: 'Workshop not found' });
  }

  let myRegistration = null;
  let myWaitlist = null;
  if (req.user && req.user.role === 'attendee') {
    myRegistration = await Registration.findOne({
      workshopId: workshop._id,
      attendeeId: req.user._id,
      registrationStatus: 'confirmed'
    });
    myWaitlist = await Waitlist.findOne({
      workshopId: workshop._id,
      attendeeId: req.user._id,
      status: { $in: ['waiting', 'offered'] }
    });
  }

  res.json({ workshop, myRegistration, myWaitlist });
}

export async function listHostWorkshops(req, res) {
  const workshops = await Workshop.find({ hostId: req.user._id }).sort({ createdAt: -1 });
  res.json({ workshops });
}

export async function createWorkshop(req, res) {
  const settings = await PlatformSettings.findOne({ key: 'default' });
  const requireApproval = settings ? settings.requireWorkshopApproval : true;
  const requestedStatus = req.body.status === 'Draft' ? 'Draft' : (requireApproval ? 'Pending Approval' : 'Published');

  const capacity = Number(req.body.capacity);
  const startDate = new Date(req.body.startDate);
  const endDate = new Date(req.body.endDate || req.body.startDate);
  const registrationOpenDate = new Date(req.body.registrationOpenDate || Date.now());
  const registrationCloseDate = new Date(req.body.registrationCloseDate || startDate);

  const workshop = await Workshop.create({
    ...req.body,
    hostId: req.user._id,
    organizer: req.body.organizer || req.user.organization || req.user.name,
    startDate,
    endDate,
    registrationOpenDate,
    registrationCloseDate,
    capacity,
    availableSeats: capacity,
    confirmedBookings: 0,
    cancelledBookings: 0,
    status: requestedStatus
  });

  if (requestedStatus === 'Pending Approval') {
    emitToAdmins('workshopSubmitted', { workshopId: String(workshop._id), title: workshop.title });
  }

  res.status(201).json({ workshop, message: `Workshop created (${requestedStatus})` });
}

export async function updateWorkshop(req, res) {
  const workshop = await Workshop.findById(req.params.id);
  if (!workshop) return res.status(404).json({ message: 'Workshop not found' });

  if (req.user.role !== 'admin' && !workshop.hostId.equals(req.user._id)) {
    return res.status(403).json({ message: 'You can only edit your own workshops' });
  }

  const confirmedCount = await Registration.countDocuments({
    workshopId: workshop._id,
    registrationStatus: 'confirmed'
  });

  if (req.body.capacity !== undefined) {
    const newCapacity = Number(req.body.capacity);
    if (newCapacity < confirmedCount) {
      return res.status(400).json({
        message: `Capacity cannot be reduced below ${confirmedCount} confirmed bookings`
      });
    }
    workshop.capacity = newCapacity;
    workshop.availableSeats = newCapacity - confirmedCount;
    workshop.confirmedBookings = confirmedCount;
    if (workshop.status === 'Fully Booked' && workshop.availableSeats > 0) {
      workshop.status = 'Published';
    } else if (workshop.status === 'Published' && workshop.availableSeats === 0) {
      workshop.status = 'Fully Booked';
    }
  }

  const dateChanged = req.body.startDate && new Date(req.body.startDate).getTime() !== workshop.startDate.getTime();
  const editableFields = [
    'title', 'description', 'category', 'instructor', 'organizer', 'image',
    'startDate', 'endDate', 'duration', 'mode', 'venue', 'city', 'fee',
    'registrationOpenDate', 'registrationCloseDate', 'cancellationPolicy',
    'contactEmail', 'contactPhone', 'tags'
  ];

  for (const field of editableFields) {
    if (req.body[field] !== undefined) {
      workshop[field] = req.body[field];
    }
  }

  await workshop.save();
  emitWorkshopSeatUpdate(workshop);

  if (dateChanged && workshop.status === 'Published') {
    const regs = await Registration.find({ workshopId: workshop._id, registrationStatus: 'confirmed' });
    await Promise.all(regs.map(r =>
      createNotification({
        userId: r.attendeeId,
        type: 'workshop_updated',
        title: 'Workshop Schedule Updated',
        message: `The schedule for "${workshop.title}" has been updated to ${new Date(workshop.startDate).toLocaleString()}.`,
        link: `/workshops/${workshop._id}`,
        emailTo: r.email
      })
    ));
  }

  res.json({ workshop, message: 'Workshop updated successfully' });
}

export async function updateWorkshopStatus(req, res) {
  const { status } = req.body;
  const workshop = await Workshop.findById(req.params.id);
  if (!workshop) return res.status(404).json({ message: 'Workshop not found' });

  if (req.user.role !== 'admin' && !workshop.hostId.equals(req.user._id)) {
    return res.status(403).json({ message: 'You can only manage your own workshops' });
  }

  const hostAllowed = ['Draft', 'Pending Approval', 'Published', 'Registration Closed', 'Cancelled'];
  if (req.user.role === 'host' && !hostAllowed.includes(status)) {
    return res.status(403).json({ message: 'Invalid status transition' });
  }

  if (req.user.role === 'host' && status === 'Published' && workshop.status === 'Draft') {
    const settings = await PlatformSettings.findOne({ key: 'default' });
    if (settings?.requireWorkshopApproval !== false) {
      return res.status(400).json({ message: 'New workshops must be submitted for admin approval first' });
    }
  }

  workshop.status = status;
  await workshop.save();
  emitWorkshopSeatUpdate(workshop);

  if (status === 'Cancelled') {
    const regs = await Registration.find({ workshopId: workshop._id, registrationStatus: 'confirmed' });
    await Promise.all(regs.map(r =>
      createNotification({
        userId: r.attendeeId,
        type: 'workshop_cancelled',
        title: 'Workshop Cancelled',
        message: `"${workshop.title}" has been cancelled by the host.`,
        link: '/attendee/bookings',
        emailTo: r.email
      })
    ));
  }

  res.json({ workshop, message: `Workshop status updated to ${status}` });
}

export async function deleteWorkshop(req, res) {
  const workshop = await Workshop.findById(req.params.id);
  if (!workshop) return res.status(404).json({ message: 'Workshop not found' });

  if (req.user.role !== 'admin' && !workshop.hostId.equals(req.user._id)) {
    return res.status(403).json({ message: 'You can only delete your own workshops' });
  }

  const confirmedCount = await Registration.countDocuments({
    workshopId: workshop._id,
    registrationStatus: 'confirmed'
  });
  if (confirmedCount > 0) {
    return res.status(400).json({ message: 'Cannot delete a workshop with active confirmed registrations. Cancel it instead.' });
  }

  await Workshop.findByIdAndDelete(workshop._id);
  await Registration.deleteMany({ workshopId: workshop._id });
  await Waitlist.deleteMany({ workshopId: workshop._id });

  res.json({ message: 'Workshop deleted successfully' });
}

export async function reportWorkshop(req, res) {
  const workshop = await Workshop.findByIdAndUpdate(
    req.params.id,
    { $inc: { reportedCount: 1 } },
    { new: true }
  );
  if (!workshop) return res.status(404).json({ message: 'Workshop not found' });
  emitToAdmins('workshopReported', { workshopId: String(workshop._id), title: workshop.title });
  res.json({ message: 'Thank you. This workshop has been flagged for admin review.' });
}

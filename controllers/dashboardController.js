import User from '../models/User.js';
import Workshop from '../models/Workshop.js';
import Registration from '../models/Registration.js';
import Waitlist from '../models/Waitlist.js';
import DiscoveredEvent from '../models/DiscoveredEvent.js';
import EventSyncLog from '../models/EventSyncLog.js';

export async function getAttendeeDashboard(req, res) {
  const now = new Date();
  const [registrations, waitlistEntries, recommended] = await Promise.all([
    Registration.find({ attendeeId: req.user._id }).populate('workshopId').sort({ createdAt: -1 }),
    Waitlist.find({ attendeeId: req.user._id, status: { $in: ['waiting', 'offered'] } }).populate('workshopId'),
    Workshop.find({ status: 'Published', startDate: { $gte: now }, availableSeats: { $gt: 0 } })
      .sort({ isTrending: -1, startDate: 1 })
      .limit(4)
  ]);

  const confirmed = registrations.filter(r => r.registrationStatus === 'confirmed' && r.workshopId);
  const upcomingBookings = confirmed.filter(r => new Date(r.workshopId.endDate) >= now);
  const completedWorkshops = confirmed.filter(r => new Date(r.workshopId.endDate) < now);

  res.json({
    stats: {
      upcomingBookings: upcomingBookings.length,
      totalBookings: confirmed.length,
      completedWorkshops: completedWorkshops.length,
      waitlistedWorkshops: waitlistEntries.length
    },
    upcomingBookings,
    waitlistEntries,
    recentActivity: registrations.slice(0, 5),
    recommendedWorkshops: recommended
  });
}

export async function getHostDashboard(req, res) {
  const workshops = await Workshop.find({ hostId: req.user._id }).sort({ startDate: 1 });
  const workshopIds = workshops.map(w => w._id);

  const totalWorkshops = workshops.length;
  const totalCapacity = workshops.reduce((sum, w) => sum + (w.capacity || 0), 0);
  const totalBookings = workshops.reduce((sum, w) => sum + (w.confirmedBookings || 0), 0);
  const availableSeats = workshops.reduce((sum, w) => sum + (w.availableSeats || 0), 0);
  const occupancyPercentage = totalCapacity ? Math.round((totalBookings / totalCapacity) * 100) : 0;

  const [trends, departments] = await Promise.all([
    Registration.aggregate([
      { $match: { workshopId: { $in: workshopIds }, registrationStatus: 'confirmed' } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]),
    Registration.aggregate([
      { $match: { workshopId: { $in: workshopIds }, registrationStatus: 'confirmed' } },
      { $group: { _id: '$department', count: { $sum: 1 } } }
    ])
  ]);

  res.json({
    stats: {
      totalWorkshops,
      totalBookings,
      totalCapacity,
      availableSeats,
      occupancyPercentage
    },
    workshopWise: workshops.map(w => ({
      _id: w._id,
      title: w.title,
      status: w.status,
      capacity: w.capacity,
      confirmedBookings: w.confirmedBookings,
      availableSeats: w.availableSeats,
      cancelledBookings: w.cancelledBookings,
      occupancyPercentage: w.occupancyPercentage
    })),
    trends: trends.map(t => ({ date: t._id, count: t.count })),
    departments: departments.map(d => ({ name: d._id || 'Other', value: d.count }))
  });
}

export async function getAdminDashboard(req, res) {
  const [
    totalAttendees,
    totalHosts,
    totalWorkshops,
    totalBookings,
    discoveredEventsCount,
    pendingHosts,
    pendingWorkshops,
    pendingDiscovered,
    reportedWorkshops,
    popularCategories,
    registrationTrends,
    recentSyncLogs
  ] = await Promise.all([
    User.countDocuments({ role: 'attendee' }),
    User.countDocuments({ role: 'host' }),
    Workshop.countDocuments(),
    Registration.countDocuments({ registrationStatus: 'confirmed' }),
    DiscoveredEvent.countDocuments(),
    User.countDocuments({ role: 'host', accountStatus: 'pending' }),
    Workshop.countDocuments({ status: 'Pending Approval' }),
    DiscoveredEvent.countDocuments({ approvalStatus: 'pending' }),
    Workshop.countDocuments({ reportedCount: { $gt: 0 } }),
    Workshop.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 }, bookings: { $sum: '$confirmedBookings' } } },
      { $sort: { bookings: -1, count: -1 } },
      { $limit: 8 }
    ]),
    Registration.aggregate([
      { $match: { registrationStatus: 'confirmed' } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
      { $limit: 30 }
    ]),
    EventSyncLog.find().sort({ createdAt: -1 }).limit(5)
  ]);

  res.json({
    stats: {
      totalAttendees,
      totalHosts,
      totalWorkshops,
      totalBookings,
      discoveredEventsCount,
      pendingApprovals: pendingHosts + pendingWorkshops + pendingDiscovered,
      pendingHosts,
      pendingWorkshops,
      pendingDiscovered,
      reportedWorkshops
    },
    popularCategories: popularCategories.map(c => ({ name: c._id, workshops: c.count, bookings: c.bookings })),
    registrationTrends: registrationTrends.map(t => ({ date: t._id, count: t.count })),
    recentSyncLogs
  });
}

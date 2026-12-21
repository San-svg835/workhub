import Waitlist from '../models/Waitlist.js';
import Workshop from '../models/Workshop.js';
import {
  joinWaitlist,
  leaveWaitlist,
  acceptWaitlistOffer,
  getWaitlistPosition
} from '../services/booking/waitlistService.js';

export async function joinWorkshopWaitlist(req, res) {
  const { entry, position } = await joinWaitlist({
    workshopId: req.params.workshopId,
    attendee: req.user
  });
  res.status(201).json({ entry, position, message: `Added to waitlist at position #${position}` });
}

export async function listMyWaitlist(req, res) {
  const entries = await Waitlist.find({
    attendeeId: req.user._id,
    status: { $in: ['waiting', 'offered', 'expired', 'accepted'] }
  })
    .populate('workshopId', 'title startDate venue city mode fee capacity availableSeats status')
    .sort({ createdAt: -1 });

  const enriched = await Promise.all(
    entries.map(async (entry) => {
      const obj = entry.toObject();
      if (entry.status === 'waiting' && entry.workshopId) {
        obj.position = await getWaitlistPosition(entry.workshopId._id, entry);
      } else {
        obj.position = null;
      }
      return obj;
    })
  );

  res.json({ waitlist: enriched });
}

export async function acceptWaitlist(req, res) {
  const { registration, workshop } = await acceptWaitlistOffer({
    waitlistId: req.params.id,
    attendee: req.user,
    registrationDetails: req.body
  });
  res.json({ registration, workshop, message: 'Seat confirmed from waitlist!' });
}

export async function removeWaitlist(req, res) {
  await leaveWaitlist({ waitlistId: req.params.id, attendeeId: req.user._id });
  res.json({ message: 'Removed from waitlist' });
}

export async function listWorkshopWaitlist(req, res) {
  const workshop = await Workshop.findById(req.params.workshopId);
  if (!workshop) return res.status(404).json({ message: 'Workshop not found' });

  if (req.user.role !== 'admin' && !workshop.hostId.equals(req.user._id)) {
    return res.status(403).json({ message: 'Access denied' });
  }

  const entries = await Waitlist.find({
    workshopId: workshop._id,
    status: { $in: ['waiting', 'offered'] }
  })
    .populate('attendeeId', 'name email phone organization department')
    .sort({ createdAt: 1 });

  res.json({ waitlist: entries });
}

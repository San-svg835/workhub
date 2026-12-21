import Waitlist from '../../models/Waitlist.js';
import Workshop from '../../models/Workshop.js';
import Registration from '../../models/Registration.js';
import PlatformSettings from '../../models/PlatformSettings.js';
import { generateRegistrationId } from '../../utils/generateRegistrationId.js';
import { createNotification } from '../notification/notificationService.js';
import { emitWorkshopSeatUpdate, emitToUser, emitToAdmins } from '../../sockets/socketServer.js';

export async function getWaitlistPosition(workshopId, entry) {
  return Waitlist.countDocuments({
    workshopId,
    status: 'waiting',
    createdAt: { $lte: entry.createdAt }
  });
}

export async function joinWaitlist({ workshopId, attendee }) {
  const workshop = await Workshop.findById(workshopId);
  if (!workshop) {
    throw Object.assign(new Error('Workshop not found'), { statusCode: 404 });
  }
  if (workshop.availableSeats > 0 && workshop.status === 'Published') {
    throw Object.assign(new Error('Seats are currently available. You can book directly.'), { statusCode: 400 });
  }
  if (['Cancelled', 'Completed', 'Registration Closed'].includes(workshop.status)) {
    throw Object.assign(new Error(`Cannot join waitlist: workshop is ${workshop.status}`), { statusCode: 400 });
  }

  const alreadyBooked = await Registration.exists({
    workshopId,
    attendeeId: attendee._id,
    registrationStatus: 'confirmed'
  });
  if (alreadyBooked) {
    throw Object.assign(new Error('You are already registered for this workshop'), { statusCode: 409 });
  }

  const existingWaitlist = await Waitlist.findOne({
    workshopId,
    attendeeId: attendee._id,
    status: { $in: ['waiting', 'offered'] }
  });
  if (existingWaitlist) {
    throw Object.assign(new Error('You are already on the waitlist for this workshop'), { statusCode: 409 });
  }

  const entry = await Waitlist.create({
    workshopId,
    attendeeId: attendee._id,
    status: 'waiting'
  });

  const position = await getWaitlistPosition(workshopId, entry);

  await createNotification({
    userId: attendee._id,
    type: 'waitlist_joined',
    title: 'Joined Waitlist',
    message: `You are #${position} on the waitlist for "${workshop.title}".`,
    link: '/attendee/waitlist',
    metadata: { workshopId: String(workshop._id), position },
    emailTo: attendee.email
  });

  return { entry, position };
}

export async function leaveWaitlist({ waitlistId, attendeeId }) {
  const entry = await Waitlist.findOneAndUpdate(
    { _id: waitlistId, attendeeId, status: { $in: ['waiting', 'offered'] } },
    { status: 'removed' },
    { new: true }
  );
  if (!entry) {
    throw Object.assign(new Error('Waitlist entry not found'), { statusCode: 404 });
  }
  if (entry.offeredAt && !entry.acceptedAt) {
    await offerSeatToNextWaitlisted(entry.workshopId);
  }
  return entry;
}

export async function offerSeatToNextWaitlisted(workshopId) {
  const workshop = await Workshop.findById(workshopId);
  if (!workshop || workshop.availableSeats <= 0) return null;
  if (!['Published', 'Fully Booked'].includes(workshop.status)) return null;

  const settings = await PlatformSettings.findOne({ key: 'default' });
  const offerMinutes = settings?.waitlistOfferMinutes || Number(process.env.WAITLIST_OFFER_MINUTES || 15);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + offerMinutes * 60 * 1000);

  const nextEntry = await Waitlist.findOneAndUpdate(
    { workshopId, status: 'waiting' },
    { status: 'offered', offeredAt: now, expiresAt },
    { sort: { createdAt: 1 }, new: true }
  ).populate('attendeeId', 'name email');

  if (!nextEntry) return null;

  await createNotification({
    userId: nextEntry.attendeeId._id,
    type: 'waitlist_offer',
    title: 'Seat Available from Waitlist!',
    message: `A seat opened up in "${workshop.title}". Accept within ${offerMinutes} minutes before the offer expires.`,
    link: '/attendee/waitlist',
    metadata: { workshopId: String(workshop._id), waitlistId: String(nextEntry._id), expiresAt },
    emailTo: nextEntry.attendeeId.email
  });

  emitToUser(nextEntry.attendeeId._id, 'waitlistOffer', {
    waitlistId: String(nextEntry._id),
    workshopId: String(workshop._id),
    workshopTitle: workshop.title,
    expiresAt
  });

  return nextEntry;
}

export async function acceptWaitlistOffer({ waitlistId, attendee, registrationDetails = {} }) {
  const now = new Date();
  const entry = await Waitlist.findOneAndUpdate(
    {
      _id: waitlistId,
      attendeeId: attendee._id,
      status: 'offered',
      expiresAt: { $gt: now }
    },
    { status: 'accepted', acceptedAt: now },
    { new: true }
  );

  if (!entry) {
    throw Object.assign(new Error('Waitlist offer is invalid or has expired'), { statusCode: 400 });
  }

  const workshop = await Workshop.findOneAndUpdate(
    {
      _id: entry.workshopId,
      availableSeats: { $gt: 0 },
      status: { $in: ['Published', 'Fully Booked'] }
    },
    { $inc: { availableSeats: -1, confirmedBookings: 1 } },
    { new: true }
  );

  if (!workshop) {
    await Waitlist.updateOne({ _id: entry._id }, { status: 'waiting', $unset: { offeredAt: 1, expiresAt: 1, acceptedAt: 1 } });
    throw Object.assign(new Error('No seats available anymore'), { statusCode: 409 });
  }

  if (workshop.availableSeats === 0 && workshop.status !== 'Fully Booked') {
    workshop.status = 'Fully Booked';
    await workshop.save();
  }

  try {
    const registration = await Registration.create({
      registrationId: generateRegistrationId(),
      attendeeId: attendee._id,
      workshopId: workshop._id,
      fullName: registrationDetails.fullName || attendee.name,
      email: attendee.email,
      phone: registrationDetails.phone || attendee.phone || '9999999999',
      college: registrationDetails.college || attendee.organization || '',
      department: registrationDetails.department || attendee.department || 'Other',
      designation: registrationDetails.designation || attendee.designation || 'Student',
      yearOfStudy: registrationDetails.yearOfStudy || attendee.yearOfStudy || '',
      preferredMode: registrationDetails.preferredMode || workshop.mode,
      specialRequirements: registrationDetails.specialRequirements || '',
      registrationStatus: 'confirmed'
    });

    emitWorkshopSeatUpdate(workshop);
    emitToUser(workshop.hostId, 'bookingCreated', {
      workshopId: String(workshop._id),
      registrationId: registration.registrationId,
      attendeeName: registration.fullName
    });
    emitToAdmins('bookingCreated', { workshopId: String(workshop._id), registrationId: registration.registrationId });

    await createNotification({
      userId: attendee._id,
      type: 'booking_confirmed',
      title: 'Waitlist Seat Confirmed!',
      message: `Your seat for "${workshop.title}" is confirmed. Ticket ID: ${registration.registrationId}`,
      link: `/confirmation/${registration._id}`,
      metadata: { workshopId: String(workshop._id), registrationId: registration.registrationId },
      emailTo: attendee.email
    });

    return { registration, workshop };
  } catch (err) {
    await Workshop.updateOne(
      { _id: workshop._id },
      { $inc: { availableSeats: 1, confirmedBookings: -1 }, $set: { status: 'Published' } }
    );
    throw err;
  }
}

export async function expireWaitlistOffers() {
  const now = new Date();
  const expiredEntries = await Waitlist.find({
    status: 'offered',
    expiresAt: { $lte: now }
  }).populate('workshopId', 'title');

  for (const entry of expiredEntries) {
    const updated = await Waitlist.findOneAndUpdate(
      { _id: entry._id, status: 'offered', expiresAt: { $lte: now } },
      { status: 'expired' },
      { new: true }
    );
    if (updated) {
      await createNotification({
        userId: entry.attendeeId,
        type: 'waitlist_expired',
        title: 'Waitlist Offer Expired',
        message: `Your reserved seat offer for "${entry.workshopId?.title || 'workshop'}" expired.`,
        link: '/attendee/waitlist'
      });
      await offerSeatToNextWaitlisted(entry.workshopId?._id || entry.workshopId);
    }
  }
}

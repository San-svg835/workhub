import mongoose from 'mongoose';
import Workshop from '../../models/Workshop.js';
import Registration from '../../models/Registration.js';
import { generateRegistrationId } from '../../utils/generateRegistrationId.js';
import { createNotification } from '../notification/notificationService.js';
import { emitWorkshopSeatUpdate, emitToUser, emitToAdmins } from '../../sockets/socketServer.js';
import { offerSeatToNextWaitlisted } from './waitlistService.js';

export async function bookWorkshopSeat({ attendee, workshopId, details = {} }) {
  if (!mongoose.isValidObjectId(workshopId)) {
    throw Object.assign(new Error('Invalid workshop ID'), { statusCode: 400 });
  }
  if (attendee.role !== 'attendee') {
    throw Object.assign(new Error('Only attendee accounts can book workshops'), { statusCode: 403 });
  }

  const existingWorkshop = await Workshop.findById(workshopId);
  if (!existingWorkshop) {
    throw Object.assign(new Error('Workshop not found'), { statusCode: 404 });
  }

  const now = new Date();
  if (existingWorkshop.status !== 'Published') {
    throw Object.assign(
      new Error(
        existingWorkshop.status === 'Fully Booked'
          ? 'This workshop is fully booked. You can join the waitlist.'
          : `Registrations are not open (status: ${existingWorkshop.status})`
      ),
      { statusCode: 409 }
    );
  }
  if (existingWorkshop.registrationOpenDate && now < existingWorkshop.registrationOpenDate) {
    throw Object.assign(new Error('Registrations have not opened yet for this workshop'), { statusCode: 400 });
  }
  if (existingWorkshop.registrationCloseDate && now > existingWorkshop.registrationCloseDate) {
    throw Object.assign(new Error('Registration deadline has passed'), { statusCode: 400 });
  }

  const duplicate = await Registration.exists({
    workshopId,
    attendeeId: attendee._id,
    registrationStatus: 'confirmed'
  });
  if (duplicate) {
    throw Object.assign(new Error('You are already registered for this workshop'), { statusCode: 409 });
  }

  const workshop = await Workshop.findOneAndUpdate(
    {
      _id: workshopId,
      status: 'Published',
      availableSeats: { $gt: 0 },
      registrationOpenDate: { $lte: now },
      registrationCloseDate: { $gte: now }
    },
    { $inc: { availableSeats: -1, confirmedBookings: 1 } },
    { new: true }
  );

  if (!workshop) {
    throw Object.assign(new Error('No seats available or registration is closed'), { statusCode: 409 });
  }

  if (workshop.availableSeats === 0) {
    workshop.status = 'Fully Booked';
    await workshop.save();
  }

  try {
    const registration = await Registration.create({
      registrationId: generateRegistrationId(),
      attendeeId: attendee._id,
      workshopId: workshop._id,
      fullName: details.fullName || attendee.name,
      email: attendee.email,
      phone: details.phone || attendee.phone || '9999999999',
      college: details.college || attendee.organization || '',
      department: details.department || attendee.department || 'Other',
      designation: details.designation || attendee.designation || 'Student',
      yearOfStudy: details.yearOfStudy || attendee.yearOfStudy || '',
      preferredMode: details.preferredMode || workshop.mode,
      specialRequirements: details.specialRequirements || '',
      registrationStatus: 'confirmed'
    });

    emitWorkshopSeatUpdate(workshop);
    emitToUser(workshop.hostId, 'bookingCreated', {
      workshopId: String(workshop._id),
      workshopTitle: workshop.title,
      registrationId: registration.registrationId,
      attendeeName: registration.fullName
    });
    emitToAdmins('bookingCreated', {
      workshopId: String(workshop._id),
      registrationId: registration.registrationId
    });

    await createNotification({
      userId: attendee._id,
      type: 'booking_confirmed',
      title: 'Booking Confirmed',
      message: `Your seat for "${workshop.title}" is confirmed. Ticket ID: ${registration.registrationId}`,
      link: `/confirmation/${registration._id}`,
      metadata: { workshopId: String(workshop._id), registrationId: registration.registrationId },
      emailTo: attendee.email
    });

    const populated = await Registration.findById(registration._id).populate('workshopId');
    return { registration: populated, workshop };
  } catch (err) {
    await Workshop.updateOne(
      { _id: workshop._id },
      {
        $inc: { availableSeats: 1, confirmedBookings: -1 },
        ...(workshop.availableSeats === 0 ? { $set: { status: 'Published' } } : {})
      }
    );
    throw err;
  }
}

export async function cancelBooking({ registrationId, attendeeId, reason = '' }) {
  const registration = await Registration.findOneAndUpdate(
    { _id: registrationId, attendeeId, registrationStatus: 'confirmed' },
    {
      registrationStatus: 'cancelled',
      cancelledAt: new Date(),
      cancellationReason: reason
    },
    { new: true }
  );

  if (!registration) {
    throw Object.assign(new Error('Confirmed booking not found or already cancelled'), { statusCode: 404 });
  }

  const workshop = await Workshop.findByIdAndUpdate(
    registration.workshopId,
    { $inc: { availableSeats: 1, confirmedBookings: -1, cancelledBookings: 1 } },
    { new: true }
  );

  if (workshop) {
    const now = new Date();
    if (workshop.status === 'Fully Booked' && workshop.availableSeats > 0 && workshop.registrationCloseDate >= now) {
      workshop.status = 'Published';
      await workshop.save();
    }
    emitWorkshopSeatUpdate(workshop);
    emitToUser(workshop.hostId, 'bookingCancelled', {
      workshopId: String(workshop._id),
      registrationId: registration.registrationId,
      attendeeName: registration.fullName
    });
    emitToAdmins('bookingCancelled', {
      workshopId: String(workshop._id),
      registrationId: registration.registrationId
    });

    await createNotification({
      userId: attendeeId,
      type: 'booking_cancelled',
      title: 'Booking Cancelled',
      message: `Your registration (${registration.registrationId}) for "${workshop.title}" has been cancelled.`,
      link: '/attendee/bookings'
    });

    await offerSeatToNextWaitlisted(workshop._id);
  }

  return { registration, workshop };
}

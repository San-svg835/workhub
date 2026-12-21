export function formatDate(dateStr) {
  if (!dateStr) return 'TBD';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

export function formatDateTime(dateStr) {
  if (!dateStr) return 'TBD';
  return new Date(dateStr).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function formatPrice(fee) {
  if (!fee || Number(fee) === 0) return 'Free';
  return `₹${Number(fee).toLocaleString('en-IN')}`;
}

export function getAvailabilityInfo(workshop) {
  if (!workshop) return { label: 'UNKNOWN', tone: 'slate' };
  const now = new Date();
  if (workshop.status === 'Cancelled') return { label: 'CANCELLED', tone: 'rose' };
  if (workshop.status === 'Completed') return { label: 'COMPLETED', tone: 'slate' };
  if (workshop.status === 'Registration Closed' || (workshop.registrationCloseDate && now > new Date(workshop.registrationCloseDate))) {
    return { label: 'REGISTRATION CLOSED', tone: 'slate' };
  }
  if (workshop.registrationOpenDate && now < new Date(workshop.registrationOpenDate)) {
    return { label: 'COMING SOON', tone: 'indigo' };
  }
  if (workshop.availableSeats <= 0 || workshop.status === 'Fully Booked') {
    return { label: 'FULLY BOOKED', tone: 'rose' };
  }
  const pct = workshop.capacity ? (workshop.availableSeats / workshop.capacity) * 100 : 100;
  if (pct <= 20) return { label: 'FEW SEATS LEFT', tone: 'amber' };
  return { label: 'OPEN', tone: 'emerald' };
}

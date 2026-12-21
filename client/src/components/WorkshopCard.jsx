import { Link } from 'react-router-dom';
import { Calendar, MapPin, Users, ArrowRight, Globe } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { formatDate, formatPrice, getAvailabilityInfo } from '../utils/formatters';

export default function WorkshopCard({ workshop }) {
  const avail = getAvailabilityInfo(workshop);
  const booked = workshop.confirmedBookings ?? (workshop.capacity - workshop.availableSeats);
  const pct = workshop.capacity ? Math.min(100, Math.round((booked / workshop.capacity) * 100)) : 0;

  return (
    <article className="wh-card-hover flex flex-col overflow-hidden">
      <div className="relative h-44 w-full overflow-hidden bg-slate-900">
        <img
          src={workshop.image || 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=900&q=80'}
          alt={workshop.title}
          className="h-full w-full object-cover transition duration-300 hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-xs font-bold text-indigo-700 shadow-sm">
            {workshop.category}
          </span>
        </div>
        <div className="absolute right-3 top-3">
          <StatusBadge label={avail.label} tone={avail.tone} className="bg-white/95 shadow-sm" />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-indigo-600">
          {workshop.organizer || workshop.instructor}
        </div>
        <h3 className="line-clamp-2 text-lg font-bold text-slate-900">{workshop.title}</h3>

        <div className="mt-3 space-y-1.5 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <Calendar size={14} className="text-slate-400" />
            <span>{formatDate(workshop.startDate)} • {workshop.duration || 'Workshop'}</span>
          </div>
          <div className="flex items-center gap-2">
            {workshop.mode === 'Online' ? (
              <Globe size={14} className="text-slate-400" />
            ) : (
              <MapPin size={14} className="text-slate-400" />
            )}
            <span className="truncate">{workshop.venue} • {workshop.city} ({workshop.mode})</span>
          </div>
        </div>

        <div className="mt-4">
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="flex items-center gap-1 font-medium text-slate-600">
              <Users size={13} /> {workshop.availableSeats} of {workshop.capacity} seats left
            </span>
            <span className="font-semibold text-slate-700">{pct}% full</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full transition-all ${pct >= 90 ? 'bg-rose-500' : pct >= 70 ? 'bg-amber-500' : 'bg-indigo-600'}`}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
          <div>
            <span className="text-xs text-slate-500">Fee</span>
            <div className="text-base font-extrabold text-slate-900">{formatPrice(workshop.fee)}</div>
          </div>
          <Link to={`/workshops/${workshop._id}`} className="wh-btn-primary py-2 text-xs">
            Details <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </article>
  );
}

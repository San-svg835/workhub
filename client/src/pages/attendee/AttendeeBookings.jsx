import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import DashboardShell from '../../components/DashboardShell';
import StatusBadge from '../../components/StatusBadge';
import { attendeeNav } from './AttendeeDashboard';
import { formatDateTime } from '../../utils/formatters';

export default function AttendeeBookings() {
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const loadBookings = () => {
    setLoading(true);
    api.get('/registrations/my')
      .then(({ data }) => setBookings(data.registrations || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this booking? Your seat will be released.')) return;
    setMessage('');
    try {
      const { data } = await api.post(`/registrations/${id}/cancel`, { reason: 'Cancelled by attendee' });
      setMessage(data.message);
      loadBookings();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not cancel booking');
    }
  };

  const now = new Date();
  const filtered = bookings.filter((b) => {
    if (filter === 'upcoming') return b.registrationStatus === 'confirmed' && b.workshopId && new Date(b.workshopId.endDate) >= now;
    if (filter === 'completed') return b.registrationStatus === 'confirmed' && b.workshopId && new Date(b.workshopId.endDate) < now;
    if (filter === 'cancelled') return b.registrationStatus === 'cancelled';
    return true;
  });

  return (
    <DashboardShell title="My Bookings" subtitle="View your workshop tickets, download confirmations, or cancel seats" navItems={attendeeNav}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {['all', 'upcoming', 'completed', 'cancelled'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                filter === tab ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        <Link to="/workshops" className="wh-btn-primary py-2 text-xs">Book Another Workshop</Link>
      </div>

      {message && <div className="mb-4 rounded-xl bg-indigo-50 p-3 text-xs font-semibold text-indigo-800">{message}</div>}

      {loading ? (
        <div className="py-12 text-center text-slate-500">Loading bookings...</div>
      ) : filtered.length === 0 ? (
        <div className="wh-card py-12 text-center text-sm text-slate-500">No bookings found for this filter.</div>
      ) : (
        <div className="space-y-4">
          {filtered.map((b) => (
            <div key={b._id} className="wh-card flex flex-wrap items-center justify-between gap-4 p-5">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-indigo-600">{b.registrationId}</span>
                  <StatusBadge
                    label={b.registrationStatus}
                    tone={b.registrationStatus === 'confirmed' ? 'emerald' : 'rose'}
                  />
                </div>
                <h3 className="mt-1 text-lg font-bold text-slate-900">{b.workshopId?.title || 'Workshop'}</h3>
                <div className="mt-1 text-xs text-slate-500">
                  {formatDateTime(b.workshopId?.startDate)} • {b.workshopId?.venue}, {b.workshopId?.city} ({b.preferredMode})
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {b.registrationStatus === 'confirmed' && (
                  <>
                    <Link to={`/confirmation/${b._id}`} className="wh-btn-primary py-2 text-xs">
                      QR Ticket &amp; Receipt
                    </Link>
                    {b.workshopId && new Date(b.workshopId.startDate) > now && (
                      <button type="button" onClick={() => handleCancel(b._id)} className="wh-btn-secondary py-2 text-xs text-rose-600">
                        Cancel Booking
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}

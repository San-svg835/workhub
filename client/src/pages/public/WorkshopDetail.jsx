import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Calendar,
  MapPin,
  Users,
  Clock,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  ArrowLeft,
  Flag
} from 'lucide-react';
import api from '../../services/api';
import { getSocket } from '../../services/socket';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import { formatDateTime, formatPrice, getAvailabilityInfo } from '../../utils/formatters';
import { DEPARTMENTS, YEARS_OF_STUDY } from '../../utils/constants';

export default function WorkshopDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [workshop, setWorkshop] = useState(null);
  const [myRegistration, setMyRegistration] = useState(null);
  const [myWaitlist, setMyWaitlist] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState('');

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    college: '',
    department: 'CSE',
    yearOfStudy: 'Third Year',
    preferredMode: 'Offline',
    specialRequirements: ''
  });

  const loadWorkshop = useCallback(async () => {
    try {
      const { data } = await api.get(`/workshops/${id}`);
      setWorkshop(data.workshop);
      setMyRegistration(data.myRegistration);
      setMyWaitlist(data.myWaitlist);
      setForm((prev) => ({
        ...prev,
        fullName: user?.name || prev.fullName,
        phone: user?.phone || prev.phone,
        college: user?.organization || prev.college,
        department: user?.department || prev.department,
        yearOfStudy: user?.yearOfStudy || prev.yearOfStudy,
        preferredMode: data.workshop?.mode || 'Offline'
      }));
    } catch (err) {
      setError(err.response?.data?.message || 'Workshop not found');
    } finally {
      setLoading(false);
    }
  }, [id, user]);

  useEffect(() => {
    loadWorkshop();
  }, [loadWorkshop]);

  useEffect(() => {
    const socket = getSocket();
    socket.emit('join:workshop', id);
    const onSeatUpdated = (payload) => {
      if (payload.workshopId === id) {
        setWorkshop((prev) =>
          prev
            ? {
                ...prev,
                availableSeats: payload.availableSeats,
                confirmedBookings: payload.confirmedBookings,
                capacity: payload.capacity,
                status: payload.status
              }
            : prev
        );
      }
    };
    socket.on('seatUpdated', onSeatUpdated);
    return () => {
      socket.emit('leave:workshop', id);
      socket.off('seatUpdated', onSeatUpdated);
    };
  }, [id]);

  const handleBook = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback('');
    try {
      const { data } = await api.post('/registrations', {
        workshopId: workshop._id,
        ...form
      });
      setBookModalOpen(false);
      navigate(`/confirmation/${data.registration._id}`);
    } catch (err) {
      setFeedback(err.response?.data?.message || 'Booking failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleJoinWaitlist = async () => {
    if (!user) return navigate('/attendee/login', { state: { from: `/workshops/${id}` } });
    setSubmitting(true);
    setFeedback('');
    try {
      const { data } = await api.post(`/waitlist/${workshop._id}`);
      setMyWaitlist(data.entry);
      setFeedback(data.message);
    } catch (err) {
      setFeedback(err.response?.data?.message || 'Could not join waitlist');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReport = async () => {
    if (!user) return navigate('/attendee/login');
    try {
      const { data } = await api.post(`/workshops/${workshop._id}/report`);
      setFeedback(data.message);
    } catch (err) {
      setFeedback(err.response?.data?.message || 'Failed to report');
    }
  };

  if (loading) return <div className="wh-container py-20 text-center text-slate-500">Loading workshop details...</div>;
  if (error || !workshop) {
    return (
      <div className="wh-container py-20 text-center">
        <p className="text-lg font-bold text-rose-600">{error || 'Workshop not found'}</p>
        <Link to="/workshops" className="wh-btn-secondary mt-4">Back to Workshops</Link>
      </div>
    );
  }

  const avail = getAvailabilityInfo(workshop);
  const booked = workshop.confirmedBookings ?? (workshop.capacity - workshop.availableSeats);
  const occupancyPct = workshop.capacity ? Math.min(100, Math.round((booked / workshop.capacity) * 100)) : 0;

  return (
    <div className="wh-container py-10">
      <Link to="/workshops" className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-indigo-600">
        <ArrowLeft size={16} /> Back to Explore Workshops
      </Link>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <div className="wh-card overflow-hidden">
            <img
              src={workshop.image || 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=80'}
              alt={workshop.title}
              className="h-72 w-full object-cover sm:h-96"
            />
            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge label={workshop.category} tone="indigo" />
                <StatusBadge label={avail.label} tone={avail.tone} />
                <StatusBadge label={workshop.mode} tone="violet" />
              </div>

              <h1 className="mt-4 text-2xl font-extrabold text-slate-900 sm:text-3xl">{workshop.title}</h1>
              <p className="mt-1 text-sm font-semibold text-indigo-600">
                Organized by {workshop.organizer} • Instructor: {workshop.instructor}
              </p>

              <div className="mt-6 grid gap-4 rounded-2xl bg-slate-50 p-4 sm:grid-cols-2">
                <div className="flex items-start gap-3">
                  <Calendar size={18} className="mt-0.5 text-indigo-600" />
                  <div>
                    <div className="text-xs font-bold uppercase text-slate-500">Schedule</div>
                    <div className="text-sm font-semibold text-slate-900">{formatDateTime(workshop.startDate)}</div>
                    <div className="text-xs text-slate-500">Duration: {workshop.duration || 'Full session'}</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin size={18} className="mt-0.5 text-indigo-600" />
                  <div>
                    <div className="text-xs font-bold uppercase text-slate-500">Venue &amp; City</div>
                    <div className="text-sm font-semibold text-slate-900">{workshop.venue}</div>
                    <div className="text-xs text-slate-500">{workshop.city}</div>
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <h2 className="text-lg font-bold text-slate-900">About this Workshop</h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">{workshop.description}</p>
              </div>

              <div className="mt-6 rounded-2xl border border-slate-200 p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <ShieldCheck size={17} className="text-indigo-600" /> Cancellation Policy
                </div>
                <p className="mt-1 text-xs text-slate-600">{workshop.cancellationPolicy}</p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
                <span>Contact: {workshop.contactEmail || workshop.hostId?.name}</span>
                <button type="button" onClick={handleReport} className="inline-flex items-center gap-1 hover:text-rose-600">
                  <Flag size={13} /> Report Event
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Booking Sidebar */}
        <div className="lg:col-span-4">
          <div className="wh-card sticky top-24 p-6">
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-bold uppercase text-slate-500">Registration Fee</span>
              <span className="text-3xl font-extrabold text-slate-900">{formatPrice(workshop.fee)}</span>
            </div>

            <div className="mt-5 rounded-xl bg-slate-50 p-4">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                <span className="flex items-center gap-1.5"><Users size={14} /> Seat Availability</span>
                <span>{occupancyPct}% Filled</span>
              </div>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className={`h-full rounded-full transition-all ${occupancyPct >= 90 ? 'bg-rose-500' : 'bg-indigo-600'}`}
                  style={{ width: `${occupancyPct}%` }}
                />
              </div>
              <div className="mt-2.5 grid grid-cols-3 text-center text-xs">
                <div>
                  <div className="font-bold text-slate-900">{workshop.capacity}</div>
                  <div className="text-slate-500">Capacity</div>
                </div>
                <div>
                  <div className="font-bold text-slate-900">{booked}</div>
                  <div className="text-slate-500">Booked</div>
                </div>
                <div>
                  <div className="font-bold text-emerald-600">{workshop.availableSeats}</div>
                  <div className="text-slate-500">Remaining</div>
                </div>
              </div>
            </div>

            <div className="mt-4 space-y-1.5 text-xs text-slate-500">
              <div className="flex items-center gap-1.5">
                <Clock size={13} /> Registration closes: {formatDateTime(workshop.registrationCloseDate)}
              </div>
            </div>

            {feedback && (
              <div className="mt-4 rounded-xl bg-indigo-50 p-3 text-xs font-medium text-indigo-800">
                {feedback}
              </div>
            )}

            <div className="mt-6 space-y-3">
              {myRegistration ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
                    <CheckCircle2 size={16} /> You are registered! ({myRegistration.registrationId})
                  </div>
                  <Link to={`/confirmation/${myRegistration._id}`} className="wh-btn-primary w-full">
                    View QR Ticket
                  </Link>
                </div>
              ) : myWaitlist ? (
                <div className="space-y-2">
                  <div className="rounded-xl bg-amber-50 p-3 text-xs font-semibold text-amber-800">
                    You are on the waitlist (Status: {myWaitlist.status}).
                  </div>
                  <Link to="/attendee/waitlist" className="wh-btn-secondary w-full">
                    Manage Waitlist
                  </Link>
                </div>
              ) : avail.label === 'OPEN' || avail.label === 'FEW SEATS LEFT' ? (
                user?.role === 'attendee' ? (
                  <button type="button" onClick={() => setBookModalOpen(true)} className="wh-btn-primary w-full py-3">
                    Book Seat Now
                  </button>
                ) : user ? (
                  <div className="rounded-xl bg-amber-50 p-3 text-xs text-amber-800">
                    Logged in as <strong>{user.role}</strong>. Use an Attendee account to book seats.
                  </div>
                ) : (
                  <Link to="/attendee/login" state={{ from: `/workshops/${id}` }} className="wh-btn-primary w-full py-3">
                    Login as Attendee to Book
                  </Link>
                )
              ) : avail.label === 'FULLY BOOKED' ? (
                <button type="button" onClick={handleJoinWaitlist} disabled={submitting} className="wh-btn-primary w-full py-3">
                  {submitting ? 'Joining...' : 'Join Waitlist'}
                </button>
              ) : (
                <div className="flex items-center gap-2 rounded-xl bg-slate-100 p-3 text-xs font-semibold text-slate-600">
                  <AlertTriangle size={16} /> {avail.label}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <Modal open={bookModalOpen} onClose={() => setBookModalOpen(false)} title="Confirm Workshop Booking">
        <form onSubmit={handleBook} className="space-y-4">
          {feedback && <div className="rounded-xl bg-rose-50 p-3 text-xs font-semibold text-rose-700">{feedback}</div>}
          <div>
            <label className="wh-label">Full Name</label>
            <input required className="wh-input" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="wh-label">Mobile Number</label>
              <input required className="wh-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div>
              <label className="wh-label">Preferred Mode</label>
              <select className="wh-input" value={form.preferredMode} onChange={(e) => setForm({ ...form, preferredMode: e.target.value })}>
                <option value="Offline">Offline</option>
                <option value="Online">Online</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>
          </div>
          <div>
            <label className="wh-label">College / Organization</label>
            <input required className="wh-input" value={form.college} onChange={(e) => setForm({ ...form, college: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="wh-label">Department</label>
              <select className="wh-input" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}>
                {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="wh-label">Year / Level</label>
              <select className="wh-input" value={form.yearOfStudy} onChange={(e) => setForm({ ...form, yearOfStudy: e.target.value })}>
                {YEARS_OF_STUDY.map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="wh-label">Special Requirements (Optional)</label>
            <input className="wh-input" value={form.specialRequirements} onChange={(e) => setForm({ ...form, specialRequirements: e.target.value })} placeholder="Dietary, accessibility, etc." />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setBookModalOpen(false)} className="wh-btn-secondary">Cancel</button>
            <button type="submit" disabled={submitting} className="wh-btn-primary">
              {submitting ? 'Reserving Seat...' : 'Confirm Booking'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

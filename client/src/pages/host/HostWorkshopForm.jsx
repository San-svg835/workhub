import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import DashboardShell from '../../components/DashboardShell';
import { hostNav } from './HostDashboard';
import { WORKSHOP_CATEGORIES } from '../../utils/constants';

function toInputDateTime(val) {
  if (!val) return '';
  const d = new Date(val);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

export default function HostWorkshopForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: WORKSHOP_CATEGORIES[0],
    instructor: user?.name || '',
    organizer: user?.organization || '',
    image: '',
    startDate: '',
    endDate: '',
    duration: '6 hours',
    mode: 'Offline',
    venue: '',
    city: 'Bengaluru',
    fee: 0,
    capacity: 50,
    registrationOpenDate: toInputDateTime(new Date()),
    registrationCloseDate: '',
    cancellationPolicy: 'Free cancellation up to 24 hours before the workshop start time.',
    contactEmail: user?.email || '',
    contactPhone: user?.phone || '',
    status: 'Pending Approval'
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    api.get(`/workshops/${id}`).then(({ data }) => {
      const w = data.workshop;
      setForm({
        title: w.title || '',
        description: w.description || '',
        category: w.category || WORKSHOP_CATEGORIES[0],
        instructor: w.instructor || '',
        organizer: w.organizer || '',
        image: w.image || '',
        startDate: toInputDateTime(w.startDate),
        endDate: toInputDateTime(w.endDate),
        duration: w.duration || '',
        mode: w.mode || 'Offline',
        venue: w.venue || '',
        city: w.city || 'Bengaluru',
        fee: w.fee ?? 0,
        capacity: w.capacity ?? 50,
        registrationOpenDate: toInputDateTime(w.registrationOpenDate),
        registrationCloseDate: toInputDateTime(w.registrationCloseDate),
        cancellationPolicy: w.cancellationPolicy || '',
        contactEmail: w.contactEmail || '',
        contactPhone: w.contactPhone || '',
        status: w.status || 'Draft'
      });
    });
  }, [id, isEdit]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        ...form,
        fee: Number(form.fee),
        capacity: Number(form.capacity)
      };
      if (isEdit) {
        await api.put(`/workshops/${id}`, payload);
      } else {
        await api.post('/workshops', payload);
      }
      navigate('/host/workshops');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save workshop');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardShell
      title={isEdit ? 'Edit Workshop' : 'Create Workshop'}
      subtitle="Configure workshop details, schedule, and seat capacity"
      navItems={hostNav}
    >
      <div className="wh-card max-w-4xl p-6 sm:p-8">
        {error && <div className="mb-5 rounded-xl bg-rose-50 p-3 text-xs font-semibold text-rose-700">{error}</div>}
        <form onSubmit={handleSubmit} className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="wh-label">Workshop Title</label>
            <input required className="wh-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g., Production AI Agents with Node.js" />
          </div>
          <div className="sm:col-span-2">
            <label className="wh-label">Description</label>
            <textarea required rows={4} className="wh-input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Curriculum, prerequisites, and outcomes..." />
          </div>
          <div>
            <label className="wh-label">Category</label>
            <select className="wh-input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {WORKSHOP_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="wh-label">Mode</label>
            <select className="wh-input" value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value })}>
              <option value="Offline">Offline</option>
              <option value="Online">Online</option>
              <option value="Hybrid">Hybrid</option>
            </select>
          </div>
          <div>
            <label className="wh-label">Instructor</label>
            <input required className="wh-input" value={form.instructor} onChange={(e) => setForm({ ...form, instructor: e.target.value })} />
          </div>
          <div>
            <label className="wh-label">Organizer</label>
            <input required className="wh-input" value={form.organizer} onChange={(e) => setForm({ ...form, organizer: e.target.value })} />
          </div>
          <div>
            <label className="wh-label">Start Date &amp; Time</label>
            <input required type="datetime-local" className="wh-input" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
          </div>
          <div>
            <label className="wh-label">End Date &amp; Time</label>
            <input required type="datetime-local" className="wh-input" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
          </div>
          <div>
            <label className="wh-label">Venue / Stream Link Label</label>
            <input required className="wh-input" value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} placeholder="91springboard, Indiranagar" />
          </div>
          <div>
            <label className="wh-label">City</label>
            <input required className="wh-input" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="Bengaluru" />
          </div>
          <div>
            <label className="wh-label">Registration Fee (₹)</label>
            <input required type="number" min={0} className="wh-input" value={form.fee} onChange={(e) => setForm({ ...form, fee: e.target.value })} />
          </div>
          <div>
            <label className="wh-label">Total Seat Capacity</label>
            <input required type="number" min={1} className="wh-input" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} />
          </div>
          <div>
            <label className="wh-label">Registration Opens</label>
            <input required type="datetime-local" className="wh-input" value={form.registrationOpenDate} onChange={(e) => setForm({ ...form, registrationOpenDate: e.target.value })} />
          </div>
          <div>
            <label className="wh-label">Registration Closes</label>
            <input required type="datetime-local" className="wh-input" value={form.registrationCloseDate} onChange={(e) => setForm({ ...form, registrationCloseDate: e.target.value })} />
          </div>
          <div>
            <label className="wh-label">Duration</label>
            <input className="wh-input" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} placeholder="6 hours" />
          </div>
          <div>
            <label className="wh-label">Banner Image URL</label>
            <input className="wh-input" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="https://..." />
          </div>
          <div className="sm:col-span-2">
            <label className="wh-label">Cancellation Policy</label>
            <input className="wh-input" value={form.cancellationPolicy} onChange={(e) => setForm({ ...form, cancellationPolicy: e.target.value })} />
          </div>
          {!isEdit && (
            <div className="sm:col-span-2">
              <label className="wh-label">Initial Submission Mode</label>
              <select className="wh-input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="Pending Approval">Submit for Admin Approval</option>
                <option value="Draft">Save as Draft</option>
              </select>
            </div>
          )}
          <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => navigate('/host/workshops')} className="wh-btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="wh-btn-primary">
              {saving ? 'Saving...' : isEdit ? 'Update Workshop' : 'Create Workshop'}
            </button>
          </div>
        </form>
      </div>
    </DashboardShell>
  );
}

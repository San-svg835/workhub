import { useState } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import DashboardShell from '../../components/DashboardShell';
import { attendeeNav } from './AttendeeDashboard';
import { DEPARTMENTS, YEARS_OF_STUDY } from '../../utils/constants';

export default function AttendeeProfile() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    organization: user?.organization || '',
    department: user?.department || 'CSE',
    yearOfStudy: user?.yearOfStudy || 'Third Year',
    city: user?.city || 'Bengaluru'
  });
  const [msg, setMsg] = useState('');

  const handleSave = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      const { data } = await api.put('/auth/profile', form);
      await refreshUser();
      setMsg(data.message);
    } catch (err) {
      setMsg(err.response?.data?.message || 'Failed to update profile');
    }
  };

  return (
    <DashboardShell title="Attendee Profile" subtitle="Manage your personal details used for workshop registrations" navItems={attendeeNav}>
      <div className="wh-card max-w-2xl p-6">
        {msg && <div className="mb-4 rounded-xl bg-indigo-50 p-3 text-xs font-semibold text-indigo-800">{msg}</div>}
        <form onSubmit={handleSave} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="wh-label">Full Name</label>
            <input className="wh-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="wh-label">Mobile Number</label>
            <input className="wh-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div>
            <label className="wh-label">City</label>
            <input className="wh-input" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className="wh-label">College / Organization</label>
            <input className="wh-input" value={form.organization} onChange={(e) => setForm({ ...form, organization: e.target.value })} />
          </div>
          <div>
            <label className="wh-label">Department</label>
            <select className="wh-input" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}>
              {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className="wh-label">Year of Study</label>
            <select className="wh-input" value={form.yearOfStudy} onChange={(e) => setForm({ ...form, yearOfStudy: e.target.value })}>
              {YEARS_OF_STUDY.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2 pt-2">
            <button type="submit" className="wh-btn-primary">Save Profile</button>
          </div>
        </form>
      </div>
    </DashboardShell>
  );
}

import { useState } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import DashboardShell from '../../components/DashboardShell';
import { hostNav } from './HostDashboard';

export default function HostProfile() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    organization: user?.organization || '',
    organizationType: user?.organizationType || '',
    designation: user?.designation || '',
    hostingExperience: user?.hostingExperience || '',
    city: user?.city || 'Bengaluru'
  });
  const [msg, setMsg] = useState('');

  const handleSave = async (e) => {
    e.preventDefault();
    const { data } = await api.put('/auth/profile', form);
    await refreshUser();
    setMsg(data.message);
  };

  return (
    <DashboardShell title="Host Profile" subtitle="Manage your organizer details" navItems={hostNav}>
      <div className="wh-card max-w-2xl p-6">
        {msg && <div className="mb-4 rounded-xl bg-indigo-50 p-3 text-xs font-semibold text-indigo-800">{msg}</div>}
        <form onSubmit={handleSave} className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="wh-label">Full Name</label>
            <input className="wh-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="wh-label">Mobile Number</label>
            <input className="wh-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div>
            <label className="wh-label">Organization</label>
            <input className="wh-input" value={form.organization} onChange={(e) => setForm({ ...form, organization: e.target.value })} />
          </div>
          <div>
            <label className="wh-label">Designation</label>
            <input className="wh-input" value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className="wh-label">Hosting Experience</label>
            <input className="wh-input" value={form.hostingExperience} onChange={(e) => setForm({ ...form, hostingExperience: e.target.value })} />
          </div>
          <div className="sm:col-span-2 pt-2">
            <button type="submit" className="wh-btn-primary">Save Host Profile</button>
          </div>
        </form>
      </div>
    </DashboardShell>
  );
}

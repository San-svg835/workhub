import { useEffect, useState, useCallback } from 'react';
import api from '../../services/api';
import DashboardShell from '../../components/DashboardShell';
import StatusBadge from '../../components/StatusBadge';
import { adminNav } from './AdminDashboard';
import { formatDateTime } from '../../utils/formatters';

export default function AdminRegistrations() {
  const [registrations, setRegistrations] = useState([]);
  const [search, setSearch] = useState('');

  const load = useCallback(() => {
    api.get('/admin/registrations', { params: { search } })
      .then(({ data }) => setRegistrations(data.registrations || []));
  }, [search]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <DashboardShell title="Platform Registrations" subtitle="Inspect all attendee bookings across WorkshopHub" navItems={adminNav}>
      <div className="mb-4">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by attendee name, email, or ticket ID..."
          className="wh-input max-w-sm"
        />
      </div>
      <div className="wh-card overflow-x-auto p-5">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="py-2.5 pr-4">Ticket ID</th>
              <th className="py-2.5 pr-4">Attendee</th>
              <th className="py-2.5 pr-4">Workshop</th>
              <th className="py-2.5 pr-4">Booked At</th>
              <th className="py-2.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {registrations.map((r) => (
              <tr key={r._id}>
                <td className="py-3 pr-4 font-mono text-xs">{r.registrationId}</td>
                <td className="py-3 pr-4">
                  <div className="font-semibold text-slate-900">{r.fullName}</div>
                  <div className="text-xs text-slate-500">{r.email}</div>
                </td>
                <td className="py-3 pr-4 text-xs">{r.workshopId?.title}</td>
                <td className="py-3 pr-4 text-xs text-slate-500">{formatDateTime(r.createdAt)}</td>
                <td className="py-3">
                  <StatusBadge label={r.registrationStatus} tone={r.registrationStatus === 'confirmed' ? 'emerald' : 'rose'} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}

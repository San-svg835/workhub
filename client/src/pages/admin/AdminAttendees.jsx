import { useEffect, useState, useCallback } from 'react';
import api from '../../services/api';
import DashboardShell from '../../components/DashboardShell';
import StatusBadge from '../../components/StatusBadge';
import { adminNav } from './AdminDashboard';

export default function AdminAttendees() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');

  const load = useCallback(() => {
    api.get('/admin/users', { params: { role: 'attendee', search } })
      .then(({ data }) => setUsers(data.users || []));
  }, [search]);

  useEffect(() => {
    load();
  }, [load]);

  const setStatus = async (id, accountStatus) => {
    await api.patch(`/admin/users/${id}/status`, { accountStatus });
    load();
  };

  return (
    <DashboardShell title="Manage Attendees" subtitle="View and moderate attendee accounts" navItems={adminNav}>
      <div className="mb-4">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search attendee name, email, or college..."
          className="wh-input max-w-sm"
        />
      </div>
      <div className="wh-card overflow-x-auto p-5">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="py-2.5 pr-4">Name</th>
              <th className="py-2.5 pr-4">Organization</th>
              <th className="py-2.5 pr-4">Status</th>
              <th className="py-2.5">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u) => (
              <tr key={u._id}>
                <td className="py-3 pr-4">
                  <div className="font-semibold text-slate-900">{u.name}</div>
                  <div className="text-xs text-slate-500">{u.email}</div>
                </td>
                <td className="py-3 pr-4 text-xs">{u.organization} ({u.department})</td>
                <td className="py-3 pr-4">
                  <StatusBadge label={u.accountStatus} tone={u.accountStatus === 'active' ? 'emerald' : 'rose'} />
                </td>
                <td className="py-3">
                  {u.accountStatus === 'active' ? (
                    <button type="button" onClick={() => setStatus(u._id, 'suspended')} className="wh-btn-secondary py-1 text-xs text-rose-600">
                      Suspend
                    </button>
                  ) : (
                    <button type="button" onClick={() => setStatus(u._id, 'active')} className="wh-btn-primary py-1 text-xs">
                      Activate
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}

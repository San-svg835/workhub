import { useEffect, useState, useCallback } from 'react';
import api from '../../services/api';
import DashboardShell from '../../components/DashboardShell';
import StatusBadge from '../../components/StatusBadge';
import { adminNav } from './AdminDashboard';

export default function AdminHosts() {
  const [hosts, setHosts] = useState([]);
  const [search, setSearch] = useState('');

  const load = useCallback(() => {
    api.get('/admin/users', { params: { role: 'host', search } })
      .then(({ data }) => setHosts(data.users || []));
  }, [search]);

  useEffect(() => {
    load();
  }, [load]);

  const setStatus = async (id, accountStatus) => {
    await api.patch(`/admin/users/${id}/status`, { accountStatus });
    load();
  };

  return (
    <DashboardShell title="Manage Hosts" subtitle="Verify, approve, or suspend workshop hosts" navItems={adminNav}>
      <div className="mb-4">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search host name, email, or organization..."
          className="wh-input max-w-sm"
        />
      </div>
      <div className="wh-card overflow-x-auto p-5">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="py-2.5 pr-4">Host</th>
              <th className="py-2.5 pr-4">Organization</th>
              <th className="py-2.5 pr-4">Status</th>
              <th className="py-2.5">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {hosts.map((h) => (
              <tr key={h._id}>
                <td className="py-3 pr-4">
                  <div className="font-semibold text-slate-900">{h.name}</div>
                  <div className="text-xs text-slate-500">{h.email} • {h.designation}</div>
                </td>
                <td className="py-3 pr-4 text-xs">{h.organization} ({h.organizationType})</td>
                <td className="py-3 pr-4">
                  <StatusBadge
                    label={h.accountStatus}
                    tone={h.accountStatus === 'active' ? 'emerald' : h.accountStatus === 'pending' ? 'amber' : 'rose'}
                  />
                </td>
                <td className="py-3 flex flex-wrap gap-2">
                  {h.accountStatus !== 'active' && (
                    <button type="button" onClick={() => setStatus(h._id, 'active')} className="wh-btn-primary py-1 text-xs">
                      Approve / Activate
                    </button>
                  )}
                  {h.accountStatus === 'pending' && (
                    <button type="button" onClick={() => setStatus(h._id, 'rejected')} className="wh-btn-secondary py-1 text-xs text-rose-600">
                      Reject
                    </button>
                  )}
                  {h.accountStatus === 'active' && (
                    <button type="button" onClick={() => setStatus(h._id, 'suspended')} className="wh-btn-secondary py-1 text-xs text-rose-600">
                      Suspend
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

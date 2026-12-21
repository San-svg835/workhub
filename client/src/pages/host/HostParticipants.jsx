import { useEffect, useState, useCallback } from 'react';
import { Download } from 'lucide-react';
import api from '../../services/api';
import DashboardShell from '../../components/DashboardShell';
import StatusBadge from '../../components/StatusBadge';
import { hostNav } from './HostDashboard';

export default function HostParticipants() {
  const [participants, setParticipants] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    api.get('/registrations/host/participants', { params: { search } })
      .then(({ data }) => setParticipants(data.registrations || []))
      .finally(() => setLoading(false));
  }, [search]);

  useEffect(() => {
    load();
  }, [load]);

  const handleExport = async () => {
    const res = await api.get('/registrations/host/export', { responseType: 'blob' });
    const url = URL.createObjectURL(new Blob([res.data]));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'workshophub-participants.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <DashboardShell title="Participants" subtitle="View and export participants across your workshops" navItems={hostNav}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search participant name, email, or ticket ID..."
          className="wh-input max-w-sm"
        />
        <button type="button" onClick={handleExport} className="wh-btn-primary py-2 text-xs">
          <Download size={14} /> Export CSV
        </button>
      </div>

      <div className="wh-card overflow-x-auto p-5">
        {loading ? (
          <div className="py-10 text-center text-slate-500">Loading participants...</div>
        ) : participants.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500">No participants found.</div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="py-2.5 pr-4">Ticket ID</th>
                <th className="py-2.5 pr-4">Participant</th>
                <th className="py-2.5 pr-4">Workshop</th>
                <th className="py-2.5 pr-4">Dept</th>
                <th className="py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {participants.map((p) => (
                <tr key={p._id}>
                  <td className="py-3 pr-4 font-mono text-xs">{p.registrationId}</td>
                  <td className="py-3 pr-4">
                    <div className="font-semibold text-slate-900">{p.fullName}</div>
                    <div className="text-xs text-slate-500">{p.email} • {p.phone}</div>
                  </td>
                  <td className="py-3 pr-4 text-xs font-medium text-slate-700">{p.workshopId?.title}</td>
                  <td className="py-3 pr-4 text-xs">{p.department}</td>
                  <td className="py-3">
                    <StatusBadge label={p.registrationStatus} tone={p.registrationStatus === 'confirmed' ? 'emerald' : 'rose'} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </DashboardShell>
  );
}

import { useEffect, useState, useCallback } from 'react';
import { RefreshCw, ExternalLink, Trash2 } from 'lucide-react';
import api from '../../services/api';
import DashboardShell from '../../components/DashboardShell';
import StatusBadge from '../../components/StatusBadge';
import { adminNav } from './AdminDashboard';
import { formatDate } from '../../utils/formatters';

export default function AdminDiscoveredEvents() {
  const [events, setEvents] = useState([]);
  const [logs, setLogs] = useState([]);
  const [syncing, setSyncing] = useState(false);
  const [msg, setMsg] = useState('');

  const load = useCallback(async () => {
    const [eRes, lRes] = await Promise.all([
      api.get('/admin/discovered-events'),
      api.get('/admin/sync-logs')
    ]);
    setEvents(eRes.data.events || []);
    setLogs(lRes.data.logs || []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSync = async () => {
    setSyncing(true);
    setMsg('');
    try {
      const { data } = await api.post('/admin/discovered-events/sync');
      setMsg(`Sync ${data.log.status}: fetched ${data.log.fetchedCount}, inserted ${data.log.insertedCount}, updated ${data.log.updatedCount}`);
      load();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Sync failed');
    } finally {
      setSyncing(false);
    }
  };

  const setApproval = async (id, approvalStatus) => {
    await api.patch(`/admin/discovered-events/${id}`, { approvalStatus });
    load();
  };

  const handleDelete = async (id) => {
    await api.delete(`/admin/discovered-events/${id}`);
    load();
  };

  return (
    <DashboardShell title="External Discovered Events" subtitle="Synchronize and moderate public tech events from external communities" navItems={adminNav}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <button type="button" onClick={handleSync} disabled={syncing} className="wh-btn-primary">
          <RefreshCw size={15} className={syncing ? 'animate-spin' : ''} />
          {syncing ? 'Synchronizing...' : 'Run Discovery Sync Now'}
        </button>
      </div>

      {msg && <div className="mb-4 rounded-xl bg-indigo-50 p-3 text-xs font-semibold text-indigo-800">{msg}</div>}

      <div className="space-y-4">
        {events.map((ev) => (
          <div key={ev._id} className="wh-card flex flex-wrap items-center justify-between gap-4 p-5">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge label={ev.approvalStatus} tone={ev.approvalStatus === 'approved' ? 'emerald' : ev.approvalStatus === 'pending' ? 'amber' : 'rose'} />
                <StatusBadge label={ev.sourceName} tone="indigo" />
                <span className="text-xs text-slate-500">{ev.eventStatus}</span>
              </div>
              <h3 className="mt-1 font-bold text-slate-900">{ev.title}</h3>
              <div className="text-xs text-slate-500">
                {formatDate(ev.startDate)} • {ev.city} ({ev.mode}) • {ev.price}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <a href={ev.externalRegistrationUrl} target="_blank" rel="noreferrer" className="wh-btn-secondary py-1.5 text-xs">
                Preview <ExternalLink size={13} />
              </a>
              {ev.approvalStatus !== 'approved' && (
                <button type="button" onClick={() => setApproval(ev._id, 'approved')} className="wh-btn-primary py-1.5 text-xs">
                  Approve
                </button>
              )}
              {ev.approvalStatus !== 'rejected' && (
                <button type="button" onClick={() => setApproval(ev._id, 'rejected')} className="wh-btn-secondary py-1.5 text-xs text-rose-600">
                  Reject
                </button>
              )}
              <button type="button" onClick={() => handleDelete(ev._id)} className="wh-btn-secondary py-1.5 text-xs text-rose-600">
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {logs.length > 0 && (
        <div className="wh-card mt-8 p-6">
          <h2 className="mb-3 text-base font-bold text-slate-900">Synchronization History</h2>
          <div className="space-y-2 text-xs">
            {logs.slice(0, 8).map((l) => (
              <div key={l._id} className="flex flex-wrap justify-between rounded-xl bg-slate-50 p-3">
                <span><strong>{l.triggerType}</strong> • {l.sourceName}</span>
                <span>+{l.insertedCount} new / {l.updatedCount} updated / {l.expiredCount} expired ({l.durationMs}ms)</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

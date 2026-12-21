import { useEffect, useState, useCallback } from 'react';
import api from '../../services/api';
import DashboardShell from '../../components/DashboardShell';
import StatusBadge from '../../components/StatusBadge';
import { adminNav } from './AdminDashboard';
import { formatDate } from '../../utils/formatters';

export default function AdminWorkshops() {
  const [workshops, setWorkshops] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');

  const load = useCallback(() => {
    api.get('/admin/workshops', { params: { status: statusFilter } })
      .then(({ data }) => setWorkshops(data.workshops || []));
  }, [statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const handleReview = async (id, action) => {
    let adminNotes = '';
    if (action === 'reject') {
      adminNotes = window.prompt('Reason for returning to draft:') || 'Needs review';
    }
    await api.patch(`/admin/workshops/${id}/review`, { action, adminNotes });
    load();
  };

  return (
    <DashboardShell title="Workshop Moderation" subtitle="Approve pending workshops, review reported events, and monitor listings" navItems={adminNav}>
      <div className="mb-4 flex flex-wrap gap-2">
        {['All', 'Pending Approval', 'Published', 'Draft', 'Cancelled'].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStatusFilter(s)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold ${
              statusFilter === s ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {workshops.map((w) => (
          <div key={w._id} className="wh-card flex flex-wrap items-center justify-between gap-4 p-5">
            <div>
              <div className="flex items-center gap-2">
                <StatusBadge label={w.status} tone={w.status === 'Published' ? 'emerald' : w.status === 'Pending Approval' ? 'amber' : 'slate'} />
                {w.reportedCount > 0 && <StatusBadge label={`${w.reportedCount} Reports`} tone="rose" />}
              </div>
              <h3 className="mt-1 text-base font-bold text-slate-900">{w.title}</h3>
              <div className="text-xs text-slate-500">
                Host: {w.hostId?.name} ({w.organizer}) • {formatDate(w.startDate)} • {w.city} • {w.confirmedBookings}/{w.capacity} seats
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {w.status === 'Pending Approval' && (
                <>
                  <button type="button" onClick={() => handleReview(w._id, 'approve')} className="wh-btn-primary py-1.5 text-xs">
                    Approve &amp; Publish
                  </button>
                  <button type="button" onClick={() => handleReview(w._id, 'reject')} className="wh-btn-secondary py-1.5 text-xs text-rose-600">
                    Reject
                  </button>
                </>
              )}
              {w.reportedCount > 0 && (
                <button type="button" onClick={() => handleReview(w._id, 'clear-reports')} className="wh-btn-secondary py-1.5 text-xs">
                  Clear Reports
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </DashboardShell>
  );
}

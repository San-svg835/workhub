import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Edit, Eye } from 'lucide-react';
import api from '../../services/api';
import DashboardShell from '../../components/DashboardShell';
import StatusBadge from '../../components/StatusBadge';
import { hostNav } from './HostDashboard';
import { formatDate, formatPrice } from '../../utils/formatters';

export default function HostWorkshops() {
  const [workshops, setWorkshops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const load = () => {
    setLoading(true);
    api.get('/workshops/host/mine')
      .then(({ data }) => setWorkshops(data.workshops || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const changeStatus = async (id, status) => {
    setMsg('');
    try {
      const { data } = await api.patch(`/workshops/${id}/status`, { status });
      setMsg(data.message);
      load();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Status update failed');
    }
  };

  return (
    <DashboardShell title="My Workshops" subtitle="Create, edit, submit for approval, and manage registrations" navItems={hostNav}>
      <div className="mb-5 flex justify-end">
        <Link to="/host/workshops/create" className="wh-btn-primary">
          <PlusCircle size={16} /> Create Workshop
        </Link>
      </div>

      {msg && <div className="mb-4 rounded-xl bg-indigo-50 p-3 text-xs font-semibold text-indigo-800">{msg}</div>}

      {loading ? (
        <div className="py-12 text-center text-slate-500">Loading your workshops...</div>
      ) : workshops.length === 0 ? (
        <div className="wh-card py-14 text-center text-sm text-slate-500">No workshops yet. Create your first workshop!</div>
      ) : (
        <div className="space-y-4">
          {workshops.map((w) => (
            <div key={w._id} className="wh-card flex flex-wrap items-center justify-between gap-4 p-5">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge label={w.status} tone={w.status === 'Published' ? 'emerald' : w.status === 'Cancelled' ? 'rose' : 'indigo'} />
                  <span className="text-xs font-semibold text-slate-500">{w.category}</span>
                </div>
                <h3 className="mt-1 text-lg font-bold text-slate-900">{w.title}</h3>
                <div className="mt-1 text-xs text-slate-500">
                  {formatDate(w.startDate)} • {w.city} ({w.mode}) • {formatPrice(w.fee)} • {w.confirmedBookings}/{w.capacity} booked
                </div>
                {w.adminNotes && <p className="mt-1 text-xs text-amber-700">Admin note: {w.adminNotes}</p>}
              </div>

              <div className="flex flex-wrap gap-2">
                {w.status === 'Draft' && (
                  <button type="button" onClick={() => changeStatus(w._id, 'Pending Approval')} className="wh-btn-primary py-2 text-xs">
                    Submit for Approval
                  </button>
                )}
                {w.status === 'Published' && (
                  <button type="button" onClick={() => changeStatus(w._id, 'Registration Closed')} className="wh-btn-secondary py-2 text-xs">
                    Close Registrations
                  </button>
                )}
                {w.status === 'Registration Closed' && (
                  <button type="button" onClick={() => changeStatus(w._id, 'Published')} className="wh-btn-secondary py-2 text-xs">
                    Reopen Registrations
                  </button>
                )}
                <Link to={`/host/workshops/${w._id}`} className="wh-btn-secondary py-2 text-xs">
                  <Eye size={14} /> Manage
                </Link>
                <Link to={`/host/workshops/${w._id}/edit`} className="wh-btn-secondary py-2 text-xs">
                  <Edit size={14} /> Edit
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}

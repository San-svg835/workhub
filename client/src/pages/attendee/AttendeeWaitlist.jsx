import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import DashboardShell from '../../components/DashboardShell';
import StatusBadge from '../../components/StatusBadge';
import { attendeeNav } from './AttendeeDashboard';
import { formatDateTime } from '../../utils/formatters';

export default function AttendeeWaitlist() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const loadWaitlist = () => {
    setLoading(true);
    api.get('/waitlist/my')
      .then(({ data }) => setEntries(data.waitlist || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadWaitlist();
  }, []);

  const handleAccept = async (id) => {
    setMessage('');
    try {
      const { data } = await api.post(`/waitlist/${id}/accept`, {});
      navigate(`/confirmation/${data.registration._id}`);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to accept seat');
      loadWaitlist();
    }
  };

  const handleLeave = async (id) => {
    try {
      await api.delete(`/waitlist/${id}`);
      loadWaitlist();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to leave waitlist');
    }
  };

  return (
    <DashboardShell title="My Waitlists" subtitle="Track your queue position and claim released seats" navItems={attendeeNav}>
      {message && <div className="mb-4 rounded-xl bg-indigo-50 p-3 text-xs font-semibold text-indigo-800">{message}</div>}

      {loading ? (
        <div className="py-12 text-center text-slate-500">Loading waitlists...</div>
      ) : entries.length === 0 ? (
        <div className="wh-card py-12 text-center text-sm text-slate-500">You are not on any waitlists.</div>
      ) : (
        <div className="space-y-4">
          {entries.map((entry) => (
            <div key={entry._id} className="wh-card flex flex-wrap items-center justify-between gap-4 p-5">
              <div>
                <div className="flex items-center gap-2">
                  <StatusBadge
                    label={entry.status.toUpperCase()}
                    tone={entry.status === 'offered' ? 'emerald' : entry.status === 'waiting' ? 'amber' : 'slate'}
                  />
                  {entry.position && (
                    <span className="text-xs font-bold text-indigo-600">Queue Position: #{entry.position}</span>
                  )}
                </div>
                <h3 className="mt-1 text-lg font-bold text-slate-900">{entry.workshopId?.title}</h3>
                <div className="mt-1 text-xs text-slate-500">
                  {formatDateTime(entry.workshopId?.startDate)} • {entry.workshopId?.city}
                </div>
                {entry.status === 'offered' && entry.expiresAt && (
                  <p className="mt-1 text-xs font-semibold text-emerald-700">
                    Seat offered! Expires at {formatDateTime(entry.expiresAt)}
                  </p>
                )}
              </div>

              <div className="flex gap-2">
                {entry.status === 'offered' && (
                  <button type="button" onClick={() => handleAccept(entry._id)} className="wh-btn-primary py-2 text-xs">
                    Accept Seat Now
                  </button>
                )}
                {['waiting', 'offered'].includes(entry.status) && (
                  <button type="button" onClick={() => handleLeave(entry._id)} className="wh-btn-secondary py-2 text-xs text-rose-600">
                    Leave Waitlist
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}

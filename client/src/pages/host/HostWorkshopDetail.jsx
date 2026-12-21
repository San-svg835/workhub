import { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import DashboardShell from '../../components/DashboardShell';
import StatusBadge from '../../components/StatusBadge';
import { hostNav } from './HostDashboard';

export default function HostWorkshopDetail() {
  const { id } = useParams();
  const [workshop, setWorkshop] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [waitlist, setWaitlist] = useState([]);
  const [newCapacity, setNewCapacity] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const loadAll = useCallback(async () => {
    const [wRes, pRes, wlRes] = await Promise.all([
      api.get(`/workshops/${id}`),
      api.get(`/registrations/host/participants?workshopId=${id}`),
      api.get(`/waitlist/workshop/${id}`)
    ]);
    setWorkshop(wRes.data.workshop);
    setNewCapacity(String(wRes.data.workshop.capacity));
    setParticipants(pRes.data.registrations || []);
    setWaitlist(wlRes.data.waitlist || []);
  }, [id]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleCapacityUpdate = async (e) => {
    e.preventDefault();
    setMsg('');
    setErr('');
    try {
      const { data } = await api.put(`/workshops/${id}`, { capacity: Number(newCapacity) });
      setWorkshop(data.workshop);
      setMsg('Capacity updated successfully');
    } catch (error) {
      setErr(error.response?.data?.message || 'Failed to update capacity');
    }
  };

  const handleCheckIn = async (regId) => {
    await api.post(`/registrations/verify/${regId}/checkin`);
    loadAll();
  };

  if (!workshop) {
    return (
      <DashboardShell title="Manage Workshop" navItems={hostNav}>
        <div className="py-12 text-center text-slate-500">Loading...</div>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell title={workshop.title} subtitle="Seat capacity management, participant roster & waitlist" navItems={hostNav}>
      <div className="space-y-6">
        {msg && <div className="rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">{msg}</div>}
        {err && <div className="rounded-xl bg-rose-50 p-3 text-xs font-semibold text-rose-700">{err}</div>}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="wh-card p-5">
            <div className="text-xs font-semibold uppercase text-slate-500">Total Capacity</div>
            <div className="mt-1 text-2xl font-extrabold">{workshop.capacity}</div>
          </div>
          <div className="wh-card p-5">
            <div className="text-xs font-semibold uppercase text-slate-500">Confirmed Bookings</div>
            <div className="mt-1 text-2xl font-extrabold text-indigo-600">{workshop.confirmedBookings}</div>
          </div>
          <div className="wh-card p-5">
            <div className="text-xs font-semibold uppercase text-slate-500">Remaining Seats</div>
            <div className="mt-1 text-2xl font-extrabold text-emerald-600">{workshop.availableSeats}</div>
          </div>
          <div className="wh-card p-5">
            <div className="text-xs font-semibold uppercase text-slate-500">Status</div>
            <div className="mt-2"><StatusBadge label={workshop.status} tone="indigo" /></div>
          </div>
        </div>

        <div className="wh-card p-6">
          <h2 className="text-base font-bold text-slate-900">Adjust Seat Capacity</h2>
          <p className="mt-1 text-xs text-slate-500">
            Capacity cannot be reduced below {workshop.confirmedBookings} confirmed bookings.
          </p>
          <form onSubmit={handleCapacityUpdate} className="mt-4 flex flex-wrap items-center gap-3">
            <input
              type="number"
              min={workshop.confirmedBookings || 1}
              value={newCapacity}
              onChange={(e) => setNewCapacity(e.target.value)}
              className="wh-input w-40"
            />
            <button type="submit" className="wh-btn-primary">Update Capacity</button>
            <Link to={`/host/workshops/${id}/edit`} className="wh-btn-secondary">Edit Full Details</Link>
          </form>
        </div>

        <div className="wh-card p-6">
          <h2 className="mb-4 text-base font-bold text-slate-900">Participants ({participants.length})</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="py-2.5 pr-4">Ticket ID</th>
                  <th className="py-2.5 pr-4">Name</th>
                  <th className="py-2.5 pr-4">Department</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5">Check-In</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {participants.map((p) => (
                  <tr key={p._id}>
                    <td className="py-3 pr-4 font-mono text-xs">{p.registrationId}</td>
                    <td className="py-3 pr-4">
                      <div className="font-semibold text-slate-900">{p.fullName}</div>
                      <div className="text-xs text-slate-500">{p.email}</div>
                    </td>
                    <td className="py-3 pr-4 text-xs">{p.department}</td>
                    <td className="py-3 pr-4">
                      <StatusBadge label={p.registrationStatus} tone={p.registrationStatus === 'confirmed' ? 'emerald' : 'rose'} />
                    </td>
                    <td className="py-3">
                      {p.checkedIn ? (
                        <StatusBadge label="Checked In" tone="emerald" />
                      ) : p.registrationStatus === 'confirmed' ? (
                        <button type="button" onClick={() => handleCheckIn(p.registrationId)} className="wh-btn-secondary py-1 text-xs">
                          Check In
                        </button>
                      ) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {waitlist.length > 0 && (
          <div className="wh-card p-6">
            <h2 className="mb-3 text-base font-bold text-slate-900">Waitlist Queue ({waitlist.length})</h2>
            <div className="space-y-2">
              {waitlist.map((wl, i) => (
                <div key={wl._id} className="flex items-center justify-between rounded-xl bg-slate-50 p-3 text-sm">
                  <div>
                    <span className="mr-2 font-bold text-indigo-600">#{i + 1}</span>
                    <span className="font-semibold">{wl.attendeeId?.name}</span> ({wl.attendeeId?.email})
                  </div>
                  <StatusBadge label={wl.status} tone={wl.status === 'offered' ? 'emerald' : 'amber'} />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}

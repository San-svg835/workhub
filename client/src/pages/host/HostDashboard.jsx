import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { LayoutDashboard, CalendarDays, PlusCircle, Users, User } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, PieChart, Pie, Cell } from 'recharts';
import api from '../../services/api';
import { getSocket } from '../../services/socket';
import DashboardShell from '../../components/DashboardShell';
import StatusBadge from '../../components/StatusBadge';

export const hostNav = [
  { to: '/host/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/host/workshops', label: 'My Workshops', icon: CalendarDays },
  { to: '/host/workshops/create', label: 'Create Workshop', icon: PlusCircle },
  { to: '/host/participants', label: 'Participants', icon: Users },
  { to: '/host/profile', label: 'Profile', icon: User }
];

const COLORS = ['#4f46e5', '#7c3aed', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899'];

export default function HostDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(() => {
    api.get('/dashboard/host')
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadDashboard();
    const socket = getSocket();
    socket.emit('join:hostDashboard');
    const refresh = () => loadDashboard();
    socket.on('bookingCreated', refresh);
    socket.on('bookingCancelled', refresh);
    socket.on('workshopCapacityUpdated', refresh);
    return () => {
      socket.off('bookingCreated', refresh);
      socket.off('bookingCancelled', refresh);
      socket.off('workshopCapacityUpdated', refresh);
    };
  }, [loadDashboard]);

  return (
    <DashboardShell title="Host Dashboard" subtitle="Real-time seat capacity, occupancy, and participant analytics" navItems={hostNav}>
      {loading ? (
        <div className="py-12 text-center text-slate-500">Loading analytics...</div>
      ) : (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: 'Total Workshops', value: data?.stats?.totalWorkshops ?? 0, tone: 'text-slate-900' },
              { label: 'Confirmed Bookings', value: data?.stats?.totalBookings ?? 0, tone: 'text-indigo-600' },
              { label: 'Available Seats', value: data?.stats?.availableSeats ?? 0, tone: 'text-emerald-600' },
              { label: 'Overall Occupancy', value: `${data?.stats?.occupancyPercentage ?? 0}%`, tone: 'text-violet-600' }
            ].map((s) => (
              <div key={s.label} className="wh-card p-5">
                <div className="text-xs font-semibold uppercase text-slate-500">{s.label}</div>
                <div className={`mt-2 text-3xl font-extrabold ${s.tone}`}>{s.value}</div>
              </div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="wh-card p-6">
              <h2 className="mb-4 text-base font-bold text-slate-900">Registration Trends</h2>
              {data?.trends?.length ? (
                <div className="h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data.trends}>
                      <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Area type="monotone" dataKey="count" stroke="#4f46e5" fill="#e0e7ff" strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="py-16 text-center text-sm text-slate-400">No registration trend data yet</p>
              )}
            </div>

            <div className="wh-card p-6">
              <h2 className="mb-4 text-base font-bold text-slate-900">Participant Department Distribution</h2>
              {data?.departments?.length ? (
                <div className="h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={data.departments} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                        {data.departments.map((_, idx) => (
                          <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="py-16 text-center text-sm text-slate-400">No participant data yet</p>
              )}
            </div>
          </div>

          <div className="wh-card p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">Workshop-wise Capacity &amp; Occupancy</h2>
              <Link to="/host/workshops/create" className="wh-btn-primary py-2 text-xs">Create Workshop</Link>
            </div>
            {data?.workshopWise?.length ? (
              <div className="space-y-4">
                {data.workshopWise.map((w) => (
                  <div key={w._id} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Link to={`/host/workshops/${w._id}`} className="font-bold text-slate-900 hover:text-indigo-600">
                        {w.title}
                      </Link>
                      <StatusBadge label={w.status} tone={w.status === 'Published' ? 'emerald' : 'indigo'} />
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                      <div className="h-full rounded-full bg-indigo-600" style={{ width: `${w.occupancyPercentage}%` }} />
                    </div>
                    <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-600">
                      <span>Capacity: <strong>{w.capacity}</strong></span>
                      <span>Booked: <strong>{w.confirmedBookings}</strong></span>
                      <span>Remaining: <strong className="text-emerald-600">{w.availableSeats}</strong></span>
                      <span>Cancelled: <strong>{w.cancelledBookings}</strong></span>
                      <span>Occupancy: <strong>{w.occupancyPercentage}%</strong></span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="py-8 text-center text-sm text-slate-500">You haven&apos;t created any workshops yet.</p>
            )}
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

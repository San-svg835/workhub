import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Users,
  Mic2,
  CalendarDays,
  Globe,
  Ticket,
  Settings
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import api from '../../services/api';
import DashboardShell from '../../components/DashboardShell';
import StatusBadge from '../../components/StatusBadge';
import { formatDateTime } from '../../utils/formatters';

export const adminNav = [
  { to: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/attendees', label: 'Attendees', icon: Users },
  { to: '/admin/hosts', label: 'Hosts', icon: Mic2 },
  { to: '/admin/workshops', label: 'Workshops', icon: CalendarDays },
  { to: '/admin/discovered-events', label: 'Discovered Events', icon: Globe },
  { to: '/admin/registrations', label: 'Registrations', icon: Ticket },
  { to: '/admin/settings', label: 'Settings', icon: Settings }
];

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/admin')
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell title="Admin Dashboard" subtitle="Platform-wide analytics, moderation queues, and sync status" navItems={adminNav}>
      {loading ? (
        <div className="py-12 text-center text-slate-500">Loading platform analytics...</div>
      ) : (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {[
              { label: 'Attendees', value: data?.stats?.totalAttendees ?? 0 },
              { label: 'Hosts', value: data?.stats?.totalHosts ?? 0 },
              { label: 'Workshops', value: data?.stats?.totalWorkshops ?? 0 },
              { label: 'Bookings', value: data?.stats?.totalBookings ?? 0 },
              { label: 'Discovered', value: data?.stats?.discoveredEventsCount ?? 0 },
              { label: 'Pending Approvals', value: data?.stats?.pendingApprovals ?? 0 }
            ].map((s) => (
              <div key={s.label} className="wh-card p-4">
                <div className="text-[11px] font-bold uppercase text-slate-500">{s.label}</div>
                <div className="mt-1.5 text-2xl font-extrabold text-slate-900">{s.value}</div>
              </div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="wh-card p-6">
              <h2 className="mb-4 text-base font-bold text-slate-900">Popular Categories</h2>
              {data?.popularCategories?.length ? (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.popularCategories}>
                      <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="bookings" fill="#4f46e5" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="py-16 text-center text-sm text-slate-400">No category data yet</p>
              )}
            </div>

            <div className="wh-card p-6">
              <h2 className="mb-4 text-base font-bold text-slate-900">Recent Event Sync Logs</h2>
              {data?.recentSyncLogs?.length ? (
                <div className="space-y-3">
                  {data.recentSyncLogs.map((log) => (
                    <div key={log._id} className="flex items-center justify-between rounded-xl bg-slate-50 p-3 text-xs">
                      <div>
                        <div className="font-bold text-slate-900">{log.sourceName}</div>
                        <div className="text-slate-500">
                          {formatDateTime(log.startedAt)} • +{log.insertedCount} new, {log.updatedCount} updated
                        </div>
                      </div>
                      <StatusBadge
                        label={log.status}
                        tone={log.status === 'success' ? 'emerald' : log.status === 'partial' ? 'amber' : 'rose'}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="py-16 text-center text-sm text-slate-400">No sync runs recorded yet</p>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

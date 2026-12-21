import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LayoutDashboard, Ticket, Clock, User, Calendar, ArrowRight } from 'lucide-react';
import api from '../../services/api';
import DashboardShell from '../../components/DashboardShell';
import WorkshopCard from '../../components/WorkshopCard';
import StatusBadge from '../../components/StatusBadge';
import { formatDateTime } from '../../utils/formatters';

export const attendeeNav = [
  { to: '/attendee/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/attendee/bookings', label: 'My Bookings', icon: Ticket },
  { to: '/attendee/waitlist', label: 'Waitlist', icon: Clock },
  { to: '/attendee/profile', label: 'Profile', icon: User }
];

export default function AttendeeDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/attendee')
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell
      title="Attendee Dashboard"
      subtitle="Track your upcoming workshops, QR tickets, and waitlist status"
      navItems={attendeeNav}
    >
      {loading ? (
        <div className="py-12 text-center text-slate-500">Loading dashboard...</div>
      ) : (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: 'Upcoming Bookings', value: data?.stats?.upcomingBookings ?? 0, tone: 'text-indigo-600' },
              { label: 'Total Bookings', value: data?.stats?.totalBookings ?? 0, tone: 'text-slate-900' },
              { label: 'Completed Workshops', value: data?.stats?.completedWorkshops ?? 0, tone: 'text-emerald-600' },
              { label: 'Waitlisted', value: data?.stats?.waitlistedWorkshops ?? 0, tone: 'text-amber-600' }
            ].map((s) => (
              <div key={s.label} className="wh-card p-5">
                <div className="text-xs font-semibold uppercase text-slate-500">{s.label}</div>
                <div className={`mt-2 text-3xl font-extrabold ${s.tone}`}>{s.value}</div>
              </div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="wh-card p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900">Upcoming Bookings</h2>
                <Link to="/attendee/bookings" className="text-xs font-semibold text-indigo-600 hover:underline">
                  View all
                </Link>
              </div>
              {data?.upcomingBookings?.length ? (
                <div className="space-y-3">
                  {data.upcomingBookings.slice(0, 4).map((b) => (
                    <div key={b._id} className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                      <div>
                        <div className="font-bold text-slate-900">{b.workshopId?.title}</div>
                        <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-500">
                          <Calendar size={12} /> {formatDateTime(b.workshopId?.startDate)}
                        </div>
                      </div>
                      <Link to={`/confirmation/${b._id}`} className="wh-btn-secondary py-1.5 text-xs">
                        QR Ticket
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center text-sm text-slate-500">
                  No upcoming bookings yet.{' '}
                  <Link to="/workshops" className="font-semibold text-indigo-600 hover:underline">Explore workshops</Link>
                </div>
              )}
            </div>

            <div className="wh-card p-6">
              <h2 className="mb-4 text-lg font-bold text-slate-900">Recent Activity</h2>
              {data?.recentActivity?.length ? (
                <div className="space-y-3">
                  {data.recentActivity.map((act) => (
                    <div key={act._id} className="flex items-center justify-between border-b border-slate-100 pb-3 last:border-0">
                      <div>
                        <div className="text-sm font-semibold text-slate-800">{act.workshopId?.title || 'Workshop'}</div>
                        <div className="text-xs text-slate-500">Ticket: {act.registrationId}</div>
                      </div>
                      <StatusBadge
                        label={act.registrationStatus}
                        tone={act.registrationStatus === 'confirmed' ? 'emerald' : 'rose'}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="py-8 text-center text-sm text-slate-500">No recent activity</p>
              )}
            </div>
          </div>

          {data?.recommendedWorkshops?.length > 0 && (
            <div>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900">Recommended Workshops</h2>
                <Link to="/workshops" className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600">
                  Explore all <ArrowRight size={14} />
                </Link>
              </div>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                {data.recommendedWorkshops.map((w) => <WorkshopCard key={w._id} workshop={w} />)}
              </div>
            </div>
          )}
        </div>
      )}
    </DashboardShell>
  );
}

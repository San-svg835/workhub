import { Link } from 'react-router-dom';
import { Users, BarChart3, ShieldCheck, CalendarCheck2, ArrowRight } from 'lucide-react';

export default function BecomeHost() {
  return (
    <div className="wh-container py-14">
      <div className="mx-auto max-w-3xl text-center">
        <span className="rounded-full bg-indigo-50 px-3.5 py-1 text-xs font-bold text-indigo-700">
          Host on WorkshopHub
        </span>
        <h1 className="mt-4 text-4xl font-extrabold text-slate-900">
          Run Technical Workshops Without the Operational Chaos
        </h1>
        <p className="mt-4 text-base text-slate-600">
          Whether you lead a Bengaluru developer community, university tech club, or engineering team, WorkshopHub gives you complete seat capacity control, automated waitlists, QR check-in, and real-time analytics.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link to="/host/register" className="wh-btn-primary px-6 py-3">
            Create Host Account <ArrowRight size={16} />
          </Link>
          <Link to="/host/login" className="wh-btn-secondary px-6 py-3">
            Host Login
          </Link>
        </div>
      </div>

      <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: Users, title: 'Strict Capacity Control', desc: 'Set exact seat caps, increase or adjust safely, and never oversell.' },
          { icon: CalendarCheck2, title: 'Automated Waitlists', desc: 'Cancelled seats are automatically offered to the next waitlisted attendee.' },
          { icon: BarChart3, title: 'Live Host Analytics', desc: 'Track occupancy %, department distribution, and export CSV rosters.' },
          { icon: ShieldCheck, title: 'QR Ticket Verification', desc: 'Verify attendee QR passes and track check-ins at the venue.' }
        ].map((f) => {
          const Icon = f.icon;
          return (
            <div key={f.title} className="wh-card p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Icon size={20} />
              </div>
              <h3 className="mt-4 font-bold text-slate-900">{f.title}</h3>
              <p className="mt-1.5 text-sm text-slate-600">{f.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

import { Link } from 'react-router-dom';
import { CalendarDays } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="wh-container grid gap-8 py-12 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2 text-white">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600">
              <CalendarDays size={17} />
            </span>
            <span className="font-display text-lg font-bold">WorkshopHub</span>
          </div>
          <p className="mt-3 text-sm text-slate-400">
            Discover. Host. Learn. Bengaluru &amp; India&apos;s marketplace for hands-on technology workshops, hackathons, and developer conferences.
          </p>
        </div>
        <div>
          <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-white">Discover</h4>
          <ul className="space-y-2 text-sm text-slate-400">
            <li><Link to="/workshops" className="hover:text-white">All Workshops</Link></li>
            <li><Link to="/workshops?city=Bengaluru" className="hover:text-white">Bengaluru Workshops</Link></li>
            <li><Link to="/workshops?mode=Online" className="hover:text-white">Online Workshops</Link></li>
            <li><Link to="/workshops?price=free" className="hover:text-white">Free Events</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-white">Portals</h4>
          <ul className="space-y-2 text-sm text-slate-400">
            <li><Link to="/attendee/login" className="hover:text-white">Attendee Portal</Link></li>
            <li><Link to="/host/login" className="hover:text-white">Host Portal</Link></li>
            <li><Link to="/become-a-host" className="hover:text-white">Become a Host</Link></li>
            <li><Link to="/admin/login" className="hover:text-white">Admin Console</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-white">Platform</h4>
          <ul className="space-y-2 text-sm text-slate-400">
            <li><Link to="/about" className="hover:text-white">About WorkshopHub</Link></li>
            <li><span>Bengaluru, Karnataka, India</span></li>
            <li><span>support@workshophub.com</span></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-800/80 py-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} WorkshopHub. All rights reserved.
      </div>
    </footer>
  );
}

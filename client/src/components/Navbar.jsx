import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CalendarDays, Bell, LogOut, Menu, X, ChevronDown, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout, notifications, unreadCount, markNotificationRead, markAllNotificationsRead } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [loginMenuOpen, setLoginMenuOpen] = useState(false);
  const navigate = useNavigate();

  const dashboardPath =
    user?.role === 'admin'
      ? '/admin/dashboard'
      : user?.role === 'host'
        ? '/host/dashboard'
        : '/attendee/dashboard';

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="wh-container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm">
            <CalendarDays size={19} />
          </span>
          <div>
            <span className="font-display text-lg font-extrabold tracking-tight text-slate-900">WorkshopHub</span>
            <span className="hidden text-[10px] font-semibold uppercase tracking-widest text-indigo-600 sm:block">
              Discover. Host. Learn.
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-semibold text-slate-600 md:flex">
          <Link to="/" className="hover:text-indigo-600">Home</Link>
          <Link to="/workshops" className="hover:text-indigo-600">Explore Workshops</Link>
          <Link to="/become-a-host" className="hover:text-indigo-600">Become a Host</Link>
          <Link to="/about" className="hover:text-indigo-600">About</Link>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen(!notifOpen)}
                  className="relative rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                  aria-label="Notifications"
                >
                  <Bell size={18} />
                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                      {unreadCount}
                    </span>
                  )}
                </button>
                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl">
                    <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-2">
                      <span className="text-xs font-bold uppercase text-slate-700">Notifications</span>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllNotificationsRead}
                          className="text-xs font-semibold text-indigo-600 hover:underline"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="max-h-72 space-y-2 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <p className="py-4 text-center text-xs text-slate-500">No notifications yet</p>
                      ) : (
                        notifications.slice(0, 8).map((n) => (
                          <div
                            key={n._id}
                            onClick={() => {
                              if (!n.isRead) markNotificationRead(n._id);
                              if (n.link) {
                                setNotifOpen(false);
                                navigate(n.link);
                              }
                            }}
                            className={`cursor-pointer rounded-xl p-2.5 text-xs transition ${
                              n.isRead ? 'bg-slate-50 text-slate-600' : 'bg-indigo-50/70 text-slate-900'
                            }`}
                          >
                            <div className="font-semibold">{n.title}</div>
                            <div className="mt-0.5 text-[11px] opacity-90">{n.message}</div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              <Link to={dashboardPath} className="wh-btn-secondary py-2">
                <LayoutDashboard size={15} />
                <span className="capitalize">{user.role} Portal</span>
              </Link>
              <button type="button" onClick={handleLogout} className="wh-btn-secondary py-2 text-rose-600">
                <LogOut size={15} /> Logout
              </button>
            </>
          ) : (
            <>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setLoginMenuOpen(!loginMenuOpen)}
                  className="wh-btn-secondary py-2"
                >
                  Login <ChevronDown size={15} />
                </button>
                {loginMenuOpen && (
                  <div
                    onMouseLeave={() => setLoginMenuOpen(false)}
                    className="absolute right-0 mt-2 w-48 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl"
                  >
                    <Link to="/attendee/login" onClick={() => setLoginMenuOpen(false)} className="block rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700">
                      Attendee Login
                    </Link>
                    <Link to="/host/login" onClick={() => setLoginMenuOpen(false)} className="block rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700">
                      Host Login
                    </Link>
                    <Link to="/admin/login" onClick={() => setLoginMenuOpen(false)} className="block rounded-xl px-3 py-2 text-sm font-medium text-slate-500 hover:bg-slate-50">
                      Admin Login
                    </Link>
                  </div>
                )}
              </div>
              <Link to="/attendee/register" className="wh-btn-primary py-2">
                Sign Up
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="rounded-xl p-2 text-slate-700 md:hidden"
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-100 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3 text-sm font-semibold text-slate-700">
            <Link to="/" onClick={() => setMobileOpen(false)}>Home</Link>
            <Link to="/workshops" onClick={() => setMobileOpen(false)}>Explore Workshops</Link>
            <Link to="/become-a-host" onClick={() => setMobileOpen(false)}>Become a Host</Link>
            <Link to="/about" onClick={() => setMobileOpen(false)}>About</Link>
            <hr className="border-slate-100" />
            {user ? (
              <>
                <Link to={dashboardPath} onClick={() => setMobileOpen(false)} className="text-indigo-600">
                  Go to {user.role} Dashboard
                </Link>
                <button type="button" onClick={handleLogout} className="text-left text-rose-600">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/attendee/login" onClick={() => setMobileOpen(false)}>Attendee Login</Link>
                <Link to="/host/login" onClick={() => setMobileOpen(false)}>Host Login</Link>
                <Link to="/attendee/register" onClick={() => setMobileOpen(false)} className="wh-btn-primary text-center">
                  Sign Up as Attendee
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

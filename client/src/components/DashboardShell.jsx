import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function DashboardShell({ title, subtitle, navItems, children }) {
  const { user } = useAuth();

  return (
    <div className="min-h-[calc(100vh-64px)] bg-slate-50 lg:grid lg:grid-cols-[250px_minmax(0,1fr)]">
      <aside className="border-b border-slate-200 bg-slate-950 p-5 text-slate-200 lg:border-b-0 lg:border-r">
        <div className="mb-6 rounded-xl bg-slate-900 p-3.5">
          <div className="text-xs font-semibold uppercase tracking-wider text-indigo-400">{user?.role} account</div>
          <div className="mt-0.5 truncate font-bold text-white">{user?.name}</div>
          <div className="truncate text-xs text-slate-400">{user?.email}</div>
        </div>
        <nav className="flex gap-2 overflow-x-auto lg:flex-col">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-950/30'
                      : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                  }`
                }
              >
                {Icon && <Icon size={17} />}
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </aside>

      <main className="p-4 sm:p-6 lg:p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-extrabold text-slate-900">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
        </div>
        {children}
      </main>
    </div>
  );
}

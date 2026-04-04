import { Link, useLocation } from 'react-router-dom';
import ChatbotWidget from '../components/ChatbotWidget';
import NotificationBell from '../components/NotificationBell';
import { useAuth } from '../context/AuthContext';

export default function DashboardLayout({ title, subtitle, children, navItems = [] }) {
  const { user, logout } = useAuth();
  const location = useLocation();

  return (
    <div className="min-h-screen px-4 py-6 md:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="card-surface rounded-[2rem] p-6 shadow-soft">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="mb-3 inline-flex rounded-full bg-teal-100 px-4 py-1 text-xs font-semibold uppercase tracking-[0.28em] text-teal-700">
                  {user?.role} Workspace
                </p>
                <h1 className="title-font text-4xl font-bold text-slate-900">{title}</h1>
                <p className="mt-2 max-w-3xl text-slate-600">{subtitle}</p>
              </div>
              <div className="flex flex-col items-start gap-3 md:items-end">
                <div className="flex items-center gap-3">
                  <NotificationBell />
                  <button onClick={logout} className="rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-slate-700">
                    Logout
                  </button>
                </div>
                <div className="text-sm text-slate-500">
                  Signed in as <span className="font-semibold text-slate-700">{user?.name}</span>
                </div>
              </div>
            </div>
            {navItems.length ? (
              <div className="flex flex-wrap gap-2">
                {navItems.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`rounded-full px-4 py-2 text-sm font-semibold transition ${location.pathname === item.to ? 'bg-slate-900 text-white' : 'bg-white text-slate-700 border border-slate-200'}`}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            ) : null}
          </div>
        </header>
        {children}
      </div>
      <ChatbotWidget />
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { notificationApi } from '../api/campusApi';
import { formatApiError, formatDateTime } from '../utils/formatters';

function BellIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
      <path d="M15 17H5.5a1 1 0 0 1-.8-1.6L6 13.7V10a6 6 0 1 1 12 0v3.7l1.3 1.7a1 1 0 0 1-.8 1.6H15" />
      <path d="M9 17a3 3 0 0 0 6 0" />
    </svg>
  );
}

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [summary, setSummary] = useState({ unreadCount: 0, notifications: [] });
  const [error, setError] = useState('');
  const [panelStyle, setPanelStyle] = useState({ top: 76, left: 16, width: 352 });
  const panelRef = useRef(null);
  const buttonRef = useRef(null);

  const loadNotifications = async () => {
    try {
      const { data } = await notificationApi.getAll();
      setSummary(data);
      setError('');
    } catch (err) {
      setError(formatApiError(err, 'Unable to load notifications.'));
    }
  };

  useEffect(() => {
    loadNotifications();
    const intervalId = window.setInterval(loadNotifications, 15000);
    return () => window.clearInterval(intervalId);
  }, []);

  useEffect(() => {
    const updatePanelPosition = () => {
      if (!buttonRef.current) return;
      const rect = buttonRef.current.getBoundingClientRect();
      const panelWidth = Math.min(380, window.innerWidth - 24);
      const left = Math.max(12, Math.min(rect.right - panelWidth, window.innerWidth - panelWidth - 12));
      setPanelStyle({
        top: rect.bottom + 12,
        left,
        width: panelWidth
      });
    };

    if (open) {
      updatePanelPosition();
      window.addEventListener('resize', updatePanelPosition);
      window.addEventListener('scroll', updatePanelPosition, true);
    }

    return () => {
      window.removeEventListener('resize', updatePanelPosition);
      window.removeEventListener('scroll', updatePanelPosition, true);
    };
  }, [open]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      const clickedButton = buttonRef.current?.contains(event.target);
      const clickedPanel = panelRef.current?.contains(event.target);
      if (!clickedButton && !clickedPanel) {
        setOpen(false);
      }
    };

    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  const markRead = async (notificationId) => {
    try {
      await notificationApi.markRead(notificationId);
      await loadNotifications();
    } catch (err) {
      setError(formatApiError(err, 'Unable to update notification.'));
    }
  };

  const overlay = open ? createPortal(
    <>
      <div className="fixed inset-0 z-[9998] bg-slate-950/10 backdrop-blur-[1px]" onClick={() => setOpen(false)} />
      <div ref={panelRef} className="fixed z-[9999] rounded-[1.75rem] border border-slate-200 bg-white p-4 shadow-[0_35px_90px_rgba(15,23,42,0.28)] ring-1 ring-slate-200/70" style={panelStyle}>
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <p className="title-font text-lg font-bold text-slate-900">Notifications</p>
            <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Unread {summary.unreadCount}</p>
          </div>
          <button type="button" onClick={() => setOpen(false)} className="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 hover:border-slate-300 hover:text-slate-900">
            Close
          </button>
        </div>
        {error ? <p className="mb-3 rounded-2xl bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p> : null}
        <div className="max-h-[70vh] space-y-3 overflow-y-auto pr-1">
          {summary.notifications.length ? summary.notifications.map((notification) => (
            <div key={notification.id} className={`rounded-2xl border p-3 ${notification.read ? 'border-slate-200 bg-slate-50' : 'border-teal-200 bg-teal-50'}`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-slate-900">{notification.title}</p>
                  <p className="mt-1 text-sm text-slate-600">{notification.message}</p>
                  <p className="mt-2 text-xs text-slate-400">{notification.createdBy} • {formatDateTime(notification.createdAt)}</p>
                </div>
                {!notification.read ? (
                  <button type="button" onClick={() => markRead(notification.id)} className="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white">
                    Mark read
                  </button>
                ) : null}
              </div>
            </div>
          )) : <p className="rounded-2xl border border-dashed border-slate-200 p-4 text-sm text-slate-500">No notifications yet.</p>}
        </div>
      </div>
    </>,
    document.body
  ) : null;

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="relative rounded-full border border-slate-200 bg-white p-3 text-slate-700 shadow-sm transition hover:border-teal-400 hover:text-teal-700"
        aria-label="Notifications"
      >
        <BellIcon />
        {summary.unreadCount > 0 ? (
          <span className="absolute -right-1 -top-1 inline-flex min-h-5 min-w-5 items-center justify-center rounded-full bg-orange-500 px-1 text-[11px] font-bold text-white">
            {summary.unreadCount}
          </span>
        ) : null}
      </button>
      {overlay}
    </>
  );
}

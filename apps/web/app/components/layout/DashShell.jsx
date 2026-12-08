import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { ROLE_HOME } from '@tcs/shared';
import { api } from '~/lib/api';
import { Button } from '~/components/ui';
import { logout } from '~/features/auth/session';
import { cn } from '~/lib/cn';
import { closeSocket, useLiveEvent } from '~/features/realtime/socket';
import { useI18n } from '~/i18n';
import { LogoMark } from './Logo.jsx';
import { ThemeToggle } from './ThemeToggle.jsx';

/**
 * Shared shell for the student, trainer and admin areas: sidebar nav + top bar.
 * @param {{ user: import('~/features/auth/session').SessionUser, title: string, nav: { to: string, label: string, end?: boolean }[] }} props
 */
export function DashShell({ user, title, nav }) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const signOut = async () => {
    await logout().catch(() => {});
    closeSocket();
    navigate('/', { replace: true });
  };
  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <aside className="border-b border-slate-900/10 bg-white/70 backdrop-blur-xl md:sticky md:top-0 md:h-dvh md:w-64 md:border-b-0 md:border-r dark:border-white/[0.08] dark:bg-white/[0.02]">
        <div className="font-display flex h-16 items-center gap-2.5 px-5 font-semibold tracking-[-0.02em]">
          <Link to="/" aria-label="The Coding Science"><LogoMark /></Link>
          {title}
        </div>
        <nav aria-label={title} className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col">
          {nav.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end}
              className={({ isActive }) => cn('whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-medium transition-colors',
                isActive ? 'bg-slate-950 text-white dark:bg-brand-300 dark:text-slate-950' : 'text-slate-600 hover:bg-slate-900/5 hover:text-slate-950 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-white')}>
              {n.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-end gap-3 border-b border-slate-900/10 bg-white/70 px-4 backdrop-blur-xl sm:px-6 dark:border-white/[0.08] dark:bg-slate-950/70">
          <ThemeToggle />
          {user.role !== 'admin' && <NotificationBell href={`${ROLE_HOME[user.role]}/notifications`} />}
          <span className="truncate text-sm text-slate-600 dark:text-slate-400">{user.name}</span>
          <Button variant="secondary" size="sm" onClick={signOut}>{t('dash.signOut')}</Button>
        </header>
        <main className="relative isolate min-w-0 flex-1 p-4 sm:p-8">
          <div aria-hidden="true" className="pointer-events-none absolute right-0 top-0 -z-10 h-80 w-[36rem] max-w-full rounded-full bg-brand-300/[0.06] blur-[100px]" />
          <div key={pathname} className="page-in"><Outlet context={{ user }} /></div>
        </main>
      </div>
    </div>
  );
}

export function DashLoading() {
  const { t } = useI18n();
  return (
    <div className="grid min-h-dvh place-items-center" role="status">
      <div className="flex flex-col items-center gap-4 text-sm text-slate-500">
        <span aria-hidden="true" className="relative size-10">
          <span className="absolute inset-0 animate-spin rounded-full border-2 border-slate-900/10 border-t-brand-500 dark:border-white/10 dark:border-t-brand-300" />
        </span>
        {t('dash.loading')}
      </div>
    </div>
  );
}

/**
 * Unread count: refreshed on navigation, bumped live by notification.new over the socket.
 * @param {{ href: string }} props
 */
function NotificationBell({ href }) {
  const { t } = useI18n();
  const [unread, setUnread] = useState(0);
  const { pathname } = useLocation();
  const check = () => api('/me/notifications?unread=true&limit=1').then((r) => setUnread(r?.meta?.unread ?? 0)).catch(() => {});
  useEffect(() => {
    void check();
    const timer = setInterval(check, 5 * 60_000); // fallback if the socket is down
    return () => clearInterval(timer);
  }, [pathname]);
  useLiveEvent('notification.new', () => setUnread((n) => n + 1));
  return (
    <Link to={href} className="relative grid size-9 place-items-center rounded-full text-slate-600 hover:bg-slate-900/5 dark:text-slate-400 dark:hover:bg-white/[0.07] dark:hover:text-white"
      aria-label={unread ? t('dash.notificationsUnread', { count: unread }) : t('dash.notifications')}>
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
      </svg>
      {unread > 0 && <span className="absolute -right-0.5 -top-0.5 grid min-w-5 place-items-center rounded-full bg-coral px-1 text-[10px] font-semibold text-slate-950">{unread > 99 ? '99+' : unread}</span>}
    </Link>
  );
}

import { Link, NavLink, Outlet, useNavigate } from 'react-router';
import { Button } from '~/components/ui';
import { logout } from '~/features/auth/session';
import { cn } from '~/lib/cn';

/**
 * Shared shell for the student, trainer and admin areas: sidebar nav + top bar.
 * @param {{ user: import('~/features/auth/session').SessionUser, title: string, nav: { to: string, label: string, end?: boolean }[] }} props
 */
export function DashShell({ user, title, nav }) {
  const navigate = useNavigate();
  const signOut = async () => {
    await logout().catch(() => {});
    navigate('/', { replace: true });
  };
  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <aside className="border-b border-slate-200 bg-white md:w-60 md:border-b-0 md:border-r dark:border-slate-800 dark:bg-slate-900">
        <div className="flex h-16 items-center gap-2 px-5 font-extrabold">
          <Link to="/" className="grid size-8 place-items-center rounded-lg bg-brand-600 text-sm text-white">TCS</Link>
          {title}
        </div>
        <nav aria-label={title} className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col">
          {nav.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end}
              className={({ isActive }) => cn('whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium',
                isActive ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800')}>
              {n.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="flex flex-1 flex-col">
        <header className="flex h-16 items-center justify-end gap-3 border-b border-slate-200 bg-white px-4 sm:px-6 dark:border-slate-800 dark:bg-slate-900">
          <span className="truncate text-sm text-slate-600 dark:text-slate-400">{user.name}</span>
          <Button variant="secondary" size="sm" onClick={signOut}>Sign out</Button>
        </header>
        <main className="flex-1 p-4 sm:p-6"><Outlet context={{ user }} /></main>
      </div>
    </div>
  );
}

export function DashLoading() {
  return <div className="grid min-h-dvh place-items-center text-sm text-slate-500" role="status">Loading…</div>;
}

import { useEffect, useState } from 'react';
import { LayoutDashboard, LogOut, Menu, Search, X } from 'lucide-react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router';
import { ROLE_HOME } from '@tcs/shared';
import { Button } from '~/components/ui';
import { fetchMe, logout } from '~/features/auth/session';
import { useI18n } from '~/i18n';
import { LogoMark } from './Logo.jsx';
import { ThemeToggle } from './ThemeToggle.jsx';
import { cn } from '~/lib/cn';

const NAV = [
  ['/courses', 'nav.courses'],
  ['/programs', 'nav.programs'],
  ['/internships', 'nav.internships'],
  ['/blog', 'nav.blog'],
  ['/about', 'nav.about'],
  ['/careers', 'nav.careers'],
  ['/contact', 'nav.contact'],
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState(/** @type {import('~/features/auth/session').SessionUser | null} */ (null));
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { t, lp } = useI18n();

  useEffect(() => {
    let active = true;
    fetchMe().then((me) => { if (active) setUser(me.user); }).catch(() => {});
    return () => { active = false; };
  }, [pathname]);

  const signOut = async () => {
    await logout().catch(() => {});
    setUser(null);
    setOpen(false);
    navigate('/', { replace: true });
  };

  const link = (/** @type {{ isActive: boolean }} */ { isActive }) =>
    cn('whitespace-nowrap rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors xl:px-3',
      isActive ? 'bg-brand-50/90 text-brand-700 dark:bg-brand-900/35 dark:text-brand-200' : 'text-slate-600 hover:bg-slate-100/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/60 dark:hover:text-white');

  return (
    <header className="sticky top-0 z-40 border-b print:hidden border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/85">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6">
        <Link to={lp('/')} className="flex shrink-0 items-center gap-2 font-extrabold tracking-tight">
          <LogoMark />
          <span className="hidden whitespace-nowrap sm:inline">{t('brand')}</span>
        </Link>
        <nav aria-label={t('nav.main')} className="hidden items-center gap-0.5 lg:flex xl:gap-1">
          {NAV.map(([to, key]) => <NavLink key={to} to={lp(to)} className={link}>{t(key)}</NavLink>)}
        </nav>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <Link
            to={lp('/search')}
            aria-label={t('common.search')}
            title={t('common.search')}
            className="grid size-9 place-items-center rounded-xl text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <Search aria-hidden="true" className="size-4" />
          </Link>
          <ThemeToggle />
          {user ? (
            <>
              <Button to={ROLE_HOME[user.role]} variant="secondary" size="sm" className="hidden whitespace-nowrap sm:inline-flex">
                <LayoutDashboard aria-hidden="true" className="size-3.5" />
                Dashboard
              </Button>
              <button
                type="button"
                onClick={signOut}
                title={t('dash.signOut')}
                aria-label={t('dash.signOut')}
                className="hidden h-8 items-center gap-1.5 rounded-xl px-2.5 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 sm:inline-flex dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <LogOut aria-hidden="true" className="size-3.5" />
              </button>
            </>
          ) : (
            <>
              <Button to="/login" variant="ghost" size="sm" className="hidden whitespace-nowrap sm:inline-flex">{t('nav.login')}</Button>
              <Button to={lp('/courses')} size="sm" className="hidden whitespace-nowrap min-[400px]:inline-flex">{t('nav.explore')}</Button>
            </>
          )}
          <button
            type="button"
            className="grid size-10 place-items-center rounded-lg lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((o) => !o)}
          >
            <span className="sr-only">{t('nav.menu')}</span>
            {open ? <X aria-hidden="true" className="size-5" /> : <Menu aria-hidden="true" className="size-5" />}
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label={t('nav.mobile')} className="border-t border-slate-200 px-4 py-3 lg:hidden dark:border-slate-800">
          {NAV.map(([to, key]) => (
            <NavLink key={to} to={lp(to)} className={(s) => cn(link(s), 'block')} onClick={() => setOpen(false)}>{t(key)}</NavLink>
          ))}
          {user ? (
            <div className="mt-2 flex flex-col gap-1 border-t border-slate-200 pt-2 dark:border-slate-800">
              <NavLink to={ROLE_HOME[user.role]} className={(s) => cn(link(s), 'block font-semibold')} onClick={() => setOpen(false)}>Dashboard ({user.name})</NavLink>
              <button type="button" onClick={signOut} className="rounded-lg px-2.5 py-2 text-left text-sm font-medium text-danger hover:bg-slate-100 dark:hover:bg-slate-800">
                {t('dash.signOut')}
              </button>
            </div>
          ) : (
            <NavLink to="/login" className={(s) => cn(link(s), 'block')} onClick={() => setOpen(false)}>{t('nav.login')}</NavLink>
          )}
        </nav>
      )}
    </header>
  );
}

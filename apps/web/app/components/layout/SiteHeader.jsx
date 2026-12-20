import { useEffect, useState } from 'react';
import { ExternalLink, LayoutDashboard, LogOut, Menu, Search, X } from 'lucide-react';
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

  useEffect(() => {
    if (!open) return;
    const onKey = (/** @type {KeyboardEvent} */ e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const signOut = async () => {
    await logout().catch(() => {});
    setUser(null);
    setOpen(false);
    navigate('/', { replace: true });
  };

  const link = (/** @type {{ isActive: boolean }} */ { isActive }) =>
    cn('nav-ink whitespace-nowrap rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors xl:px-3',
      isActive ? 'text-brand-700 dark:text-brand-300' : 'text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white');

  return (
    <header className="sticky top-0 z-40 border-b border-slate-900/10 bg-slate-50/95 backdrop-blur print:hidden dark:border-white/10 dark:bg-slate-950/95">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6">
        <Link to={lp('/')} className="font-display flex shrink-0 items-center gap-2.5 text-lg font-semibold">
          <LogoMark className="size-7" />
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
            className="grid size-9 place-items-center rounded-lg text-slate-600 transition-colors hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.07] dark:hover:text-white"
          >
            <Search aria-hidden="true" className="size-4" />
          </Link>
          <ThemeToggle />
          <a
            href="https://thecodingscience.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-1.5 rounded-lg border border-brand-600/30 bg-brand-50 px-2.5 py-1.5 text-xs font-semibold text-brand-700 transition-colors hover:bg-brand-100 sm:inline-flex dark:border-brand-400/30 dark:bg-brand-400/10 dark:text-brand-300 dark:hover:bg-brand-400/20"
          >
            Web App
            <ExternalLink aria-hidden="true" className="size-3" />
          </a>
          <a
            href="https://thecodingscience.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 rounded-md px-2.5 py-2 text-sm font-medium text-brand-700 hover:bg-slate-900/5 dark:text-brand-300 dark:hover:bg-white/[0.06]"
            onClick={() => setOpen(false)}
          >
            Launch Web App
            <ExternalLink aria-hidden="true" className="size-3.5" />
          </a>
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
                className="hidden size-9 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-900/5 hover:text-slate-900 sm:inline-flex dark:text-slate-400 dark:hover:bg-white/[0.07] dark:hover:text-white"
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
            className="grid size-10 place-items-center rounded-lg hover:bg-slate-900/5 lg:hidden dark:hover:bg-white/[0.07]"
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
        <nav id="mobile-nav" aria-label={t('nav.mobile')} className="page-in mx-auto max-w-7xl border-t border-slate-900/10 p-3 lg:hidden dark:border-white/10">
          {NAV.map(([to, key]) => (
            <NavLink key={to} to={lp(to)} className={(s) => cn(link(s), 'block py-2')} onClick={() => setOpen(false)}>{t(key)}</NavLink>
          ))}
          <a
            href="https://thecodingscience.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 rounded-md px-2.5 py-2 text-sm font-medium text-brand-700 hover:bg-slate-900/5 dark:text-brand-300 dark:hover:bg-white/[0.06]"
            onClick={() => setOpen(false)}
          >
            Launch Web App
            <ExternalLink aria-hidden="true" className="size-3.5" />
          </a>
          {user ? (
            <div className="mt-2 flex flex-col gap-1 border-t border-slate-900/10 pt-2 dark:border-white/10">
              <NavLink to={ROLE_HOME[user.role]} className={(s) => cn(link(s), 'block py-2 font-semibold')} onClick={() => setOpen(false)}>Dashboard ({user.name})</NavLink>
              <button type="button" onClick={signOut} className="rounded-md px-2.5 py-2 text-left text-sm font-medium text-danger hover:bg-slate-900/5 dark:hover:bg-white/[0.06]">
                {t('dash.signOut')}
              </button>
            </div>
          ) : (
            <NavLink to="/login" className={(s) => cn(link(s), 'block py-2')} onClick={() => setOpen(false)}>{t('nav.login')}</NavLink>
          )}
        </nav>
      )}
    </header>
  );
}

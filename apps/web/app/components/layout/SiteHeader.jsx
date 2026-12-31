import { useEffect, useState } from 'react';
import { ChevronDown, LayoutDashboard, LogOut, Menu, Search, Sparkles, X } from 'lucide-react';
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
  ['/services', 'nav.services'],
  ['/internships', 'nav.internships'],
  ['/about', 'nav.about'],
  ['/contact', 'nav.contact'],
];

const MORE_NAV = [
  ['/workshops', 'nav.workshops'],
  ['/blog', 'nav.blog'],
  ['/careers', 'nav.careers'],
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [bannerOpen, setBannerOpen] = useState(true);
  const [user, setUser] = useState(/** @type {import('~/features/auth/session').SessionUser | null} */ (null));
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { t, lp } = useI18n();

  useEffect(() => {
    setMoreOpen(false);
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    let active = true;
    fetchMe().then((me) => { if (active) setUser(me.user); }).catch(() => {});
    return () => { active = false; };
  }, [pathname]);

  useEffect(() => {
    if (!open && !moreOpen) return;
    const onKey = (/** @type {KeyboardEvent} */ e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setMoreOpen(false);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, moreOpen]);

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
      {bannerOpen && (
        <div className="bg-brand-800 px-4 py-1.5 text-xs text-white dark:bg-brand-900">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
            <Link to={lp('/courses')} className="mx-auto inline-flex items-center gap-1.5 font-medium hover:underline">
              <Sparkles aria-hidden="true" className="size-3.5 text-accent-400" />
              <span>Launch Offer: Beginner Courses at <strong>₹999</strong> · Intermediate <strong>₹1,999</strong> · Advanced <strong>₹4,999</strong> &rarr;</span>
            </Link>
            <button
              type="button"
              onClick={() => setBannerOpen(false)}
              aria-label="Dismiss announcement"
              className="rounded p-0.5 text-brand-200 transition-colors hover:text-white"
            >
              <X aria-hidden="true" className="size-3.5" />
            </button>
          </div>
        </div>
      )}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6">
        <Link to={lp('/')} className="font-display flex shrink-0 items-center gap-2.5 text-lg font-semibold">
          <LogoMark className="size-7" />
          <span className="hidden whitespace-nowrap sm:inline">{t('brand')}</span>
        </Link>
        <nav aria-label={t('nav.main')} className="hidden items-center gap-0.5 lg:flex xl:gap-1">
          {NAV.map(([to, key]) => <NavLink key={to} to={lp(to)} className={link}>{t(key)}</NavLink>)}
          <div className="relative">
            <button
              type="button"
              aria-expanded={moreOpen}
              onClick={() => setMoreOpen((v) => !v)}
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2.5 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:text-slate-950 xl:px-3 dark:text-slate-300 dark:hover:text-white"
            >
              {t('nav.more')}
              <ChevronDown aria-hidden="true" className={cn('size-3.5 transition-transform', moreOpen && 'rotate-180')} />
            </button>
            {moreOpen && (
              <div className="absolute right-0 top-full mt-2 w-48 rounded-xl border border-slate-900/10 bg-white p-1.5 shadow-lg dark:border-white/10 dark:bg-slate-900">
                {MORE_NAV.map(([to, key]) => (
                  <NavLink
                    key={to}
                    to={lp(to)}
                    onClick={() => setMoreOpen(false)}
                    className={({ isActive }) => cn(
                      'block rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                      isActive ? 'bg-brand-50 text-brand-700 dark:bg-brand-400/10 dark:text-brand-300' : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/[0.06]',
                    )}
                  >
                    {t(key)}
                  </NavLink>
                ))}
              </div>
            )}
          </div>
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
          {[...NAV, ...MORE_NAV].map(([to, key]) => (
            <NavLink key={to} to={lp(to)} className={(s) => cn(link(s), 'block py-2')} onClick={() => setOpen(false)}>{t(key)}</NavLink>
          ))}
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

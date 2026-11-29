import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { Button } from '~/components/ui';
import { alternatePath, useI18n } from '~/i18n';
import { cn } from '~/lib/cn';

const NAV = [
  ['/courses', 'nav.courses'],
  ['/programs', 'nav.programs'],
  ['/internships', 'nav.internships'],
  ['/blog', 'nav.blog'],
  ['/careers', 'nav.careers'],
  ['/about', 'nav.about'],
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { t, locale, lp } = useI18n();
  const { pathname, search } = useLocation();
  const link = (/** @type {{ isActive: boolean }} */ { isActive }) =>
    cn('rounded-lg px-3 py-2 text-sm font-medium transition-colors',
      isActive ? 'text-brand-600 dark:text-brand-300' : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white');
  const other = locale === 'hi' ? 'en' : 'hi';

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6">
        <Link to={lp('/')} className="flex items-center gap-2 font-extrabold tracking-tight">
          <span className="grid size-8 place-items-center rounded-lg bg-brand-600 text-sm text-white">TCS</span>
          <span className="hidden sm:inline">{t('brand')}</span>
        </Link>
        <nav aria-label={t('nav.main')} className="hidden items-center gap-1 lg:flex">
          {NAV.map(([to, key]) => <NavLink key={to} to={lp(to)} className={link}>{t(key)}</NavLink>)}
        </nav>
        <div className="flex items-center gap-2">
          <Link to={alternatePath(pathname, search)} hrefLang={other} lang={other} aria-label={t('nav.languageLabel')}
            className="rounded-lg px-2 py-2 text-sm font-semibold text-slate-600 hover:text-brand-600 dark:text-slate-300">
            {t('nav.language')}
          </Link>
          <Button to="/login" variant="ghost" size="sm" className="hidden sm:inline-flex">{t('nav.login')}</Button>
          <Button to={lp('/courses')} size="sm" className="hidden min-[400px]:inline-flex">{t('nav.explore')}</Button>
          <button
            type="button"
            className="rounded-lg p-2 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((o) => !o)}
          >
            <span className="sr-only">{t('nav.menu')}</span>
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2"><path d={open ? 'M6 6l12 12M18 6L6 18' : 'M4 7h16M4 12h16M4 17h16'} /></svg>
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label={t('nav.mobile')} className="border-t border-slate-200 px-4 py-3 lg:hidden dark:border-slate-800">
          {[...NAV.map(([to, key]) => [lp(to), key]), ['/login', 'nav.login']].map(([to, key]) => (
            <NavLink key={to} to={to} className={(s) => cn(link(s), 'block')} onClick={() => setOpen(false)}>{t(key)}</NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}

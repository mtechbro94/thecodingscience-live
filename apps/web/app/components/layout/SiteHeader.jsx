import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router';
import { Button } from '~/components/ui';
import { alternatePath, useI18n } from '~/i18n';
import { LogoMark } from './Logo.jsx';
import { cn } from '~/lib/cn';

const NAV = [
  ['/courses', 'nav.courses'],
  ['/programs', 'nav.programs'],
  ['/blog', 'nav.blog'],
];
// Less-visited pages sit under "More" so the bar stays focused on learning. "Careers" is jobs at TCS.
const MORE = [
  ['/internships', 'nav.internships'],
  ['/about', 'nav.about'],
  ['/careers', 'footer.teach'],
  ['/contact', 'nav.contact'],
];

/** "More" dropdown: closes on outside click, Escape and navigation. */
function MoreMenu() {
  const { t, lp } = useI18n();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const ref = useRef(/** @type {HTMLDivElement | null} */ (null));
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (/** @type {MouseEvent} */ e) => { if (!ref.current?.contains(/** @type {Node} */ (e.target))) setOpen(false); };
    const onKey = (/** @type {KeyboardEvent} */ e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);
  const active = MORE.some(([to]) => pathname === lp(to));
  return (
    <div ref={ref} className="relative">
      <button type="button" aria-expanded={open} aria-controls="more-nav" onClick={() => setOpen((o) => !o)}
        className={cn('inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
          active ? 'text-brand-600 dark:text-brand-300' : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white')}>
        {t('nav.more')}<ChevronDown aria-hidden="true" className={cn('size-4 transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <ul id="more-nav" className="absolute right-0 top-full mt-2 w-52 rounded-xl bg-white p-1.5 shadow-lg ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-700">
          {MORE.map(([to, key]) => (
            <li key={to}><NavLink to={lp(to)} className={({ isActive }) => cn('block rounded-lg px-3 py-2 text-sm', isActive ? 'bg-brand-50 font-semibold text-brand-700 dark:bg-brand-900/40 dark:text-brand-200' : 'text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800')}>{t(key)}</NavLink></li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { t, locale, lp } = useI18n();
  const { pathname, search } = useLocation();
  const link = (/** @type {{ isActive: boolean }} */ { isActive }) =>
    cn('rounded-lg px-3 py-2 text-sm font-medium transition-colors',
      isActive ? 'text-brand-600 dark:text-brand-300' : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white');
  const other = locale === 'hi' ? 'en' : 'hi';

  return (
    <header className="sticky top-0 z-40 border-b print:hidden border-slate-200/70 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6">
        <Link to={lp('/')} className="flex items-center gap-2 font-extrabold tracking-tight">
          <LogoMark />
          <span className="hidden sm:inline">{t('brand')}</span>
        </Link>
        <nav aria-label={t('nav.main')} className="hidden items-center gap-1 lg:flex">
          {NAV.map(([to, key]) => <NavLink key={to} to={lp(to)} className={link}>{t(key)}</NavLink>)}
          <MoreMenu />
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
          {[...[...NAV, ...MORE].map(([to, key]) => [lp(to), key]), ['/login', 'nav.login']].map(([to, key]) => (
            <NavLink key={to} to={to} className={(s) => cn(link(s), 'block')} onClick={() => setOpen(false)}>{t(key)}</NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}

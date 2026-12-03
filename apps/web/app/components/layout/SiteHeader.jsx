import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Link, NavLink } from 'react-router';
import { Button } from '~/components/ui';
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
  ['/careers', 'footer.teach'],
  ['/contact', 'nav.contact'],
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { t, lp } = useI18n();
  const link = (/** @type {{ isActive: boolean }} */ { isActive }) =>
    cn('whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-medium transition-colors xl:px-3',
      isActive ? 'text-brand-600 dark:text-brand-300' : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white');

  return (
    <header className="sticky top-0 z-40 border-b print:hidden border-slate-200/70 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6">
        <Link to={lp('/')} className="flex shrink-0 items-center gap-2 font-extrabold tracking-tight">
          <LogoMark />
          <span className="hidden whitespace-nowrap sm:inline">{t('brand')}</span>
        </Link>
        <nav aria-label={t('nav.main')} className="hidden items-center gap-0.5 lg:flex xl:gap-1">
          {NAV.map(([to, key]) => <NavLink key={to} to={lp(to)} className={link}>{t(key)}</NavLink>)}
        </nav>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <ThemeToggle />
          <Button to="/login" variant="ghost" size="sm" className="hidden whitespace-nowrap sm:inline-flex">{t('nav.login')}</Button>
          <Button to={lp('/courses')} size="sm" className="hidden whitespace-nowrap min-[400px]:inline-flex">{t('nav.explore')}</Button>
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
          {[...NAV.map(([to, key]) => [lp(to), key]), ['/login', 'nav.login']].map(([to, key]) => (
            <NavLink key={to} to={to} className={(s) => cn(link(s), 'block')} onClick={() => setOpen(false)}>{t(key)}</NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}

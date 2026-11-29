import { useState } from 'react';
import { Link, NavLink } from 'react-router';
import { Button } from '~/components/ui';
import { cn } from '~/lib/cn';

const NAV = [
  { to: '/courses', label: 'Courses' },
  { to: '/programs', label: 'Programs' },
  { to: '/internships', label: 'Internships' },
  { to: '/blog', label: 'Blog' },
  { to: '/careers', label: 'Careers' },
  { to: '/about', label: 'About' },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const link = ({ isActive }) =>
    cn('rounded-lg px-3 py-2 text-sm font-medium transition-colors',
      isActive ? 'text-brand-600 dark:text-brand-300' : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white');

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2 font-extrabold tracking-tight">
          <span className="grid size-8 place-items-center rounded-lg bg-brand-600 text-sm text-white">TCS</span>
          <span className="hidden sm:inline">The Coding Science</span>
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {NAV.map((n) => <NavLink key={n.to} to={n.to} className={link}>{n.label}</NavLink>)}
        </nav>
        <div className="flex items-center gap-2">
          <Button to="/login" variant="ghost" size="sm" className="hidden sm:inline-flex">Log in</Button>
          <Button to="/courses" size="sm">Explore courses</Button>
          <button
            type="button"
            className="rounded-lg p-2 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((o) => !o)}
          >
            <span className="sr-only">Menu</span>
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2"><path d={open ? 'M6 6l12 12M18 6L6 18' : 'M4 7h16M4 12h16M4 17h16'} /></svg>
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="border-t border-slate-200 px-4 py-3 lg:hidden dark:border-slate-800">
          {[...NAV, { to: '/login', label: 'Log in' }].map((n) => (
            <NavLink key={n.to} to={n.to} className={(s) => cn(link(s), 'block')} onClick={() => setOpen(false)}>{n.label}</NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}

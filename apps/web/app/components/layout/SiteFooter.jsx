import { Link } from 'react-router';

const COLUMNS = [
  { title: 'Learn', links: [['/courses', 'Courses'], ['/programs', 'Programs'], ['/internships', 'Internships']] },
  { title: 'Company', links: [['/about', 'About'], ['/careers', 'Teach with us'], ['/contact', 'Contact']] },
  { title: 'Resources', links: [['/blog', 'Blog'], ['/search', 'Search']] },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div>
          <p className="font-extrabold">The Coding Science</p>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Live, mentor-led tech courses and career tracks.</p>
        </div>
        {COLUMNS.map((c) => (
          <div key={c.title}>
            <p className="text-sm font-semibold">{c.title}</p>
            <ul className="mt-3 space-y-2 text-sm">
              {c.links.map(([to, label]) => (
                <li key={to}><Link to={to} className="text-slate-600 hover:text-brand-600 dark:text-slate-400">{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="border-t border-slate-200 py-6 text-center text-xs text-slate-500 dark:border-slate-800">
        © {new Date().getFullYear()} The Coding Science. All rights reserved.
      </p>
    </footer>
  );
}

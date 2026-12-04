import { Link } from 'react-router';
import { useI18n } from '~/i18n';
import { LogoMark } from './Logo.jsx';

const COLUMNS = [
  { title: 'footer.learn', links: [['/courses', 'nav.courses'], ['/programs', 'nav.programs'], ['/internships', 'nav.internships']] },
  { title: 'footer.company', links: [['/about', 'nav.about'], ['/careers', 'footer.teach'], ['/contact', 'footer.contact']] },
  { title: 'footer.resources', links: [['/blog', 'nav.blog'], ['/search', 'footer.search']] },
  { title: 'footer.legal', links: [['/privacy', 'footer.privacy'], ['/terms', 'footer.terms'], ['/refund-policy', 'footer.refund']] },
];

export function SiteFooter() {
  const { t, lp } = useI18n();
  return (
    <footer className="print:hidden border-t border-slate-200/80 bg-white dark:border-slate-800/80 dark:bg-slate-950">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-6">
        <div className="lg:col-span-2">
          <Link to={lp('/')} className="inline-flex items-center gap-2 font-extrabold tracking-tight">
            <LogoMark />
            <span>{t('brand')}</span>
          </Link>
          <p className="mt-2 text-xs font-semibold uppercase tracking-[0.12em] text-brand-600 dark:text-brand-400">
            {t('home.badge')}
          </p>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-600 dark:text-slate-400">{t('tagline')}</p>
        </div>
        {COLUMNS.map((c) => (
          <div key={c.title}>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-900 dark:text-slate-100">{t(c.title)}</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {c.links.map(([to, label]) => (
                <li key={to}>
                  <Link to={lp(to)} className="text-slate-600 transition-colors hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-300">
                    {t(label)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-slate-200/80 dark:border-slate-800/80">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:px-6">
          <p>{t('footer.rights', { year: new Date().getFullYear() })}</p>
          <p>Jammu &amp; Kashmir, India</p>
        </div>
      </div>
    </footer>
  );
}

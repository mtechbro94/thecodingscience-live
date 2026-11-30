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
    <footer className="print:hidden border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-5">
        <div>
          <p className="flex items-center gap-2 font-extrabold"><LogoMark />{t('brand')}</p>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{t('tagline')}</p>
        </div>
        {COLUMNS.map((c) => (
          <div key={c.title}>
            <p className="text-sm font-semibold">{t(c.title)}</p>
            <ul className="mt-3 space-y-2 text-sm">
              {c.links.map(([to, label]) => (
                <li key={to}><Link to={lp(to)} className="text-slate-600 hover:text-brand-600 dark:text-slate-400">{t(label)}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="border-t border-slate-200 py-6 text-center text-xs text-slate-500 dark:border-slate-800">
        {t('footer.rights', { year: new Date().getFullYear() })}
      </p>
    </footer>
  );
}

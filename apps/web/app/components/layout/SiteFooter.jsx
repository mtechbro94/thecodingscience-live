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
    <footer className="relative isolate overflow-hidden border-t border-slate-900/10 bg-white print:hidden dark:border-white/10 dark:bg-slate-950">
      <div aria-hidden="true" className="drift absolute -bottom-40 left-1/3 -z-10 h-80 w-[40rem] rounded-full bg-brand-300/10 blur-3xl [--drift-dur:26s] dark:bg-brand-300/[0.07]" />
      <div className="mx-auto grid max-w-7xl gap-12 px-4 pb-10 pt-20 sm:grid-cols-2 sm:px-6 lg:grid-cols-6">
        <div className="lg:col-span-2">
          <Link to={lp('/')} className="font-display inline-flex items-center gap-2.5 text-lg font-semibold tracking-[-0.02em]">
            <LogoMark />
            <span>{t('brand')}</span>
          </Link>
          <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-slate-900/10 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.14em] text-slate-600 dark:border-white/12 dark:text-slate-400">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-brand-500 dark:bg-brand-300" />
            {t('home.badge')}
          </p>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-slate-600 dark:text-slate-400">{t('tagline')}</p>
        </div>
        {COLUMNS.map((c) => (
          <div key={c.title}>
            <p className="font-display text-xs font-medium uppercase tracking-[0.18em] text-slate-500">{t(c.title)}</p>
            <ul className="mt-5 space-y-3 text-sm">
              {c.links.map(([to, label]) => (
                <li key={to}>
                  <Link to={lp(to)} className="text-slate-700 transition-colors hover:text-slate-950 dark:text-slate-300 dark:hover:text-brand-300">
                    {t(label)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p aria-hidden="true" className="font-display pointer-events-none mx-auto max-w-7xl select-none px-4 text-[17vw] font-semibold leading-[0.8] tracking-[-0.06em] text-slate-900/[0.05] sm:px-6 lg:text-[12.5rem] dark:text-white/[0.04]">
        coding science
      </p>
      <div className="border-t border-slate-900/10 dark:border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:px-6">
          <p>{t('footer.rights', { year: new Date().getFullYear() })}</p>
          <p>Jammu &amp; Kashmir, India</p>
        </div>
      </div>
    </footer>
  );
}

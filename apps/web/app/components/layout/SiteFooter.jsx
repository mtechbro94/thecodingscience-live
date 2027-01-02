import { ExternalLink, Globe } from 'lucide-react';
import { Link } from 'react-router';
import { useI18n } from '~/i18n';
import { LogoMark } from './Logo.jsx';

const COLUMNS = [
  { title: 'footer.learn', links: [['/courses', 'nav.courses'], ['/programs', 'nav.programs'], ['/workshops', 'nav.workshops'], ['/internships', 'nav.internships']] },
  { title: 'footer.company', links: [['/services', 'nav.services'], ['/about', 'nav.about'], ['/about#team', 'nav.team'], ['/careers', 'footer.teach'], ['/contact', 'footer.contact']] },
  { title: 'footer.resources', links: [['/blog', 'nav.blog'], ['/verify', 'footer.verify'], ['/search', 'footer.search']] },
  { title: 'footer.legal', links: [['/privacy', 'footer.privacy'], ['/terms', 'footer.terms'], ['/refund-policy', 'footer.refund']] },
];

const SOCIAL_LABELS = /** @type {Record<string, string>} */ ({
  youtube: 'YouTube',
  instagram: 'Instagram',
  linkedin: 'LinkedIn',
  website: 'Website',
  github: 'GitHub',
  x: 'X',
  twitter: 'X',
  facebook: 'Facebook',
  telegram: 'Telegram',
});

/** Platform-specific brand mark, falling back to a globe icon for websites or other links. @param {{ kind: string }} props */
function SocialIcon({ kind }) {
  const cls = 'size-3.5 shrink-0';
  switch (kind) {
    case 'linkedin':
      return (
        <svg aria-hidden="true" data-icon="linkedin" viewBox="0 0 24 24" fill="currentColor" className={cls}>
          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
        </svg>
      );
    case 'facebook':
      return (
        <svg aria-hidden="true" data-icon="facebook" viewBox="0 0 24 24" fill="currentColor" className={cls}>
          <path d="M12 2.04c-5.5 0-10 4.49-10 10.02 0 5 3.66 9.15 8.44 9.9v-7H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.23.19 2.23.19v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.9h-2.33v7a10 10 0 0 0 8.44-9.9c0-5.53-4.5-10.02-10-10.02z" />
        </svg>
      );
    case 'instagram':
      return (
        <svg aria-hidden="true" data-icon="instagram" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cls}>
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
        </svg>
      );
    case 'youtube':
      return (
        <svg aria-hidden="true" data-icon="youtube" viewBox="0 0 24 24" fill="currentColor" className={cls}>
          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
        </svg>
      );
    case 'github':
      return (
        <svg aria-hidden="true" data-icon="github" viewBox="0 0 24 24" fill="currentColor" className={cls}>
          <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
        </svg>
      );
    case 'x':
    case 'twitter':
      return (
        <svg aria-hidden="true" data-icon="x" viewBox="0 0 24 24" fill="currentColor" className={cls}>
          <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
        </svg>
      );
    case 'telegram':
      return (
        <svg aria-hidden="true" data-icon="telegram" viewBox="0 0 24 24" fill="currentColor" className={cls}>
          <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
        </svg>
      );
    default:
      return <Globe aria-hidden="true" data-icon="website" className={cls} />;
  }
}

/**
 * Normalize `socials` setting (object map `{ linkedin: url }` or array `[{ label, url }]`)
 * and keep only safe http(s) URLs.
 * @param {unknown} value
 * @returns {{ key: string, label: string, url: string }[]}
 */
function normalizeSocials(value) {
  /** @type {[string, unknown][]} */
  const raw = Array.isArray(value)
    ? value.map((item) => [String(item?.key ?? item?.label ?? ''), item?.url ?? item?.href])
    : value && typeof value === 'object'
      ? Object.entries(value)
      : [];
  /** @type {{ key: string, label: string, url: string }[]} */
  const out = [];
  for (const [k, v] of raw) {
    const key = k.trim().toLowerCase();
    const url = typeof v === 'string' ? v.trim() : '';
    if (key && /^https?:\/\//i.test(url)) out.push({ key, label: SOCIAL_LABELS[key] ?? k.trim(), url });
  }
  return out;
}

/** @param {{ socials?: unknown }} props */
export function SiteFooter({ socials } = {}) {
  const { t, lp } = useI18n();
  const links = normalizeSocials(socials);
  return (
    <footer className="bg-brand-900 text-brand-100 print:hidden dark:bg-slate-900">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 pb-12 pt-16 sm:grid-cols-2 sm:px-6 lg:grid-cols-6">
        <div className="lg:col-span-2">
          <Link to={lp('/')} className="font-display inline-flex items-center gap-2.5 text-xl font-semibold text-white">
            <LogoMark />
            <span>{t('brand')}</span>
          </Link>
          <p className="mt-5 max-w-sm leading-relaxed text-brand-200">{t('tagline')}</p>
          <p className="mt-3 text-sm text-brand-300">{t('home.badge')}</p>
          {links.length > 0 && (
            <ul aria-label="Social links" className="mt-6 flex flex-wrap gap-2">
              {links.map((s) => (
                <li key={s.key}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 px-3 py-1.5 text-xs font-medium text-brand-100 transition-colors hover:border-white/50 hover:text-white"
                  >
                    <SocialIcon kind={s.key} />
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        {COLUMNS.map((c) => (
          <div key={c.title}>
            <p className="text-sm font-semibold text-white">{t(c.title)}</p>
            <ul className="mt-4 space-y-3 text-sm">
              {c.links.map(([to, label]) => (
                <li key={to}>
                  <Link to={lp(to)} className="text-brand-200 transition-colors hover:text-white">
                    {t(label)}
                  </Link>
                </li>
              ))}
              {c.title === 'footer.resources' && (
                <li>
                  <a
                    href="https://thecodingscience.vercel.app/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-brand-200 transition-colors hover:text-white"
                  >
                    Open Web App
                    <ExternalLink aria-hidden="true" className="size-3" />
                  </a>
                </li>
              )}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 pb-20 pt-6 text-xs text-brand-300 sm:flex-row sm:px-6 lg:pb-6 lg:pl-20 lg:pr-20">
          <p>{t('footer.rights', { year: new Date().getFullYear() })}</p>
          <p>Jammu &amp; Kashmir, India</p>
        </div>
      </div>
    </footer>
  );
}

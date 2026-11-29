export { formatINR } from '@tcs/shared';

/** @type {Record<string, Intl.DateTimeFormat>} */
const dateFmts = {};
/** @param {string | Date | null | undefined} d @param {'en' | 'hi'} [locale] */
export function formatDate(d, locale = 'en') {
  if (!d) return '';
  dateFmts[locale] ??= new Intl.DateTimeFormat(`${locale}-IN`, { day: 'numeric', month: 'short', year: 'numeric' });
  return dateFmts[locale].format(new Date(d));
}

/** @param {string} level */
export function levelLabel(level) {
  return level === 'all' ? 'All levels' : level.charAt(0).toUpperCase() + level.slice(1);
}

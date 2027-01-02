export { formatINR } from '@tcs/shared';

/** @type {Record<string, Intl.DateTimeFormat>} */
const dateFmts = {};
/** @param {string | Date | null | undefined} d @param {'en'} [locale] */
export function formatDate(d, locale = 'en') {
  if (!d) return '';
  dateFmts[locale] ??= new Intl.DateTimeFormat(`${locale}-IN`, { day: 'numeric', month: 'short', year: 'numeric' });
  return dateFmts[locale].format(new Date(d));
}

/** @param {string} level */
export function levelLabel(level) {
  return level === 'all' ? 'All levels' : level.charAt(0).toUpperCase() + level.slice(1);
}

/** @type {Record<string, Intl.DateTimeFormat>} */
const dateTimeFmts = {};
/** Class times, always shown in India time (classes are scheduled in IST). @param {string | Date | null | undefined} d @param {'en'} [locale] */
export function formatDateTime(d, locale = 'en') {
  if (!d) return '';
  dateTimeFmts[locale] ??= new Intl.DateTimeFormat(`${locale}-IN`, { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' });
  return dateTimeFmts[locale].format(new Date(d));
}

/** Allow only http(s) URLs in external <a href> attributes (blocks javascript:/data: XSS). @param {string | null | undefined} url */
export function safeHttpUrl(url) {
  if (typeof url !== 'string') return null;
  const trimmed = url.trim();
  return /^https?:\/\//i.test(trimmed) ? trimmed : null;
}

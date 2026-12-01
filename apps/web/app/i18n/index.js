import { createInstance } from 'i18next';
import { createContext, useContext } from 'react';
import { I18nContext } from 'react-i18next';
import { useLocation } from 'react-router';
import en from './en.js';
import hi from './hi.js';

/**
 * Public-site i18n (architecture §4): English has no prefix, Hindi lives under /hi/…
 * One i18next instance per locale, created synchronously so SSR and hydration render the same text.
 */

/** @typedef {'en' | 'hi'} Locale */

/** Paths that have a Hindi version. Dashboards, checkout and auth stay unprefixed. */
const PUBLIC = ['/courses', '/career-tracks', '/programs', '/blog', '/internships', '/careers', '/about', '/contact', '/search', '/privacy', '/terms', '/refund-policy'];

/** @param {string} pathname @returns {Locale} */
export const localeFromPath = (pathname) => (pathname === '/hi' || pathname.startsWith('/hi/') ? 'hi' : 'en');

/** Drop a leading /hi. @param {string} pathname */
export const stripLocale = (pathname) => (localeFromPath(pathname) === 'hi' ? pathname.slice(3) || '/' : pathname);

/** @param {string} path */
const isPublic = (path) => {
  const p = path.split(/[?#]/)[0];
  return p === '/' || PUBLIC.some((x) => p === x || p.startsWith(`${x}/`));
};

/** Prefix a public path for the locale; other paths (checkout, login, query-only links) pass through. @param {Locale} locale @param {string} path */
export function localePath(locale, path) {
  if (locale === 'en' || !path.startsWith('/') || !isPublic(path)) return path;
  return path === '/' ? '/hi' : `/hi${path}`;
}

/** The same page in the other language, keeping the query string. @param {string} pathname @param {string} search */
export function alternatePath(pathname, search = '') {
  const base = stripLocale(pathname);
  return (localeFromPath(pathname) === 'hi' ? base : localePath('hi', base)) + search;
}

/** @type {Partial<Record<Locale, import('i18next').i18n>>} */
const instances = {};

/** @param {Locale} locale */
export function i18nFor(locale) {
  let inst = instances[locale];
  if (!inst) {
    inst = createInstance();
    void inst.init({
      lng: locale, fallbackLng: 'en', initAsync: false, interpolation: { escapeValue: false },
      resources: { en: { translation: en }, hi: { translation: hi } },
    });
    instances[locale] = inst;
  }
  return inst;
}

/** Translate outside React (meta functions). @param {Locale} locale */
export const tFor = (locale) => i18nFor(locale).t;

/** Admin-edited text from the CMS, keyed "page.key" (e.g. "home.title"); it wins over the built-in strings. */
export const ContentContext = createContext(/** @type {Record<string, unknown>} */ ({}));

/** @param {string} text @param {Record<string, unknown> | undefined} vars */
const fill = (text, vars) => text.replace(/\{\{\s*(\w+)\s*\}\}/g, (m, k) => (vars && k in vars ? String(vars[k]) : m));

/**
 * Locale-aware helpers: t(), the locale and a path prefixer. The nearest I18nextProvider decides the
 * language (SiteLayout from the path, the student area and checkout from the learner's choice); screens
 * without one (staff dashboards) fall back to the path, which means English.
 */
export function useI18n() {
  const { pathname } = useLocation();
  const ctx = useContext(I18nContext);
  const i18n = ctx?.i18n ?? i18nFor(localeFromPath(pathname));
  const locale = /** @type {Locale} */ (i18n.language === 'hi' ? 'hi' : 'en');
  const overrides = useContext(ContentContext);
  const t = /** @type {import('i18next').TFunction} */ (/** @type {unknown} */ ((/** @type {string} */ key, /** @type {any} */ opts) => {
    const v = overrides[key];
    if (v === undefined || v === '') return i18n.t(key, opts);
    return typeof v === 'string' ? fill(v, opts) : v;
  }));
  return { t, locale, lp: (/** @type {string} */ path) => localePath(localeFromPath(pathname), path) };
}

/** The language the learner picked last on the public site (SiteLayout stores it), else their profile setting. @param {{ locale?: string | null } | null | undefined} user @returns {Locale} */
export function learnerLocale(user) {
  try {
    const v = globalThis.localStorage?.getItem('tcs.lang');
    if (v === 'hi' || v === 'en') return v;
  } catch { /* storage blocked */ }
  return user?.locale === 'hi' ? 'hi' : 'en';
}

/** Append ?locale=hi to an API path when the page is Hindi. @param {string} path @param {Request | string} from request or pathname */
export function withLocale(path, from) {
  const pathname = typeof from === 'string' ? from : new URL(from.url).pathname;
  if (localeFromPath(pathname) === 'en') return path;
  return `${path}${path.includes('?') ? '&' : '?'}locale=hi`;
}

/** Append ?locale=hi to an API path when the learner reads checkout in Hindi. @param {string} path */
export const withLearnerLocale = (path) => (learnerLocale(null) === 'hi' ? `${path}${path.includes('?') ? '&' : '?'}locale=hi` : path);

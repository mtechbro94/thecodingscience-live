import { createInstance } from 'i18next';
import { createContext, useContext } from 'react';
import { I18nContext } from 'react-i18next';
import en from './en.js';

/**
 * Site text. The site is English only: one i18next instance, created synchronously so SSR and hydration
 * render the same text. Admin-edited CMS blocks (ContentContext below) win over the built-in strings.
 */

/** @typedef {'en'} Locale */

/** Kept so callers needn't change; there is only one language. @param {string} [_pathname] @returns {Locale} */
export const localeFromPath = (_pathname) => 'en';

/** @type {import('i18next').i18n | undefined} */
let instance;

/** @param {string} [_locale] */
export function i18nFor(_locale) {
  if (!instance) {
    instance = createInstance();
    void instance.init({ lng: 'en', fallbackLng: 'en', initAsync: false, interpolation: { escapeValue: false }, resources: { en: { translation: en } } });
  }
  return instance;
}

/** Translate outside React (meta functions). @param {string} [_locale] */
export const tFor = (_locale) => i18nFor().t;

/** Admin-edited text from the CMS, keyed "page.key" (e.g. "home.title"); it wins over the built-in strings. */
export const ContentContext = createContext(/** @type {Record<string, unknown>} */ ({}));

/** @param {string} text @param {Record<string, unknown> | undefined} vars */
const fill = (text, vars) => text.replace(/\{\{\s*(\w+)\s*\}\}/g, (m, k) => (vars && k in vars ? String(vars[k]) : m));

/**
 * `t()` (admin-edited text first, then the built-in string) and `lp()`, which returns the path unchanged
 * (kept so links keep working through one helper). Screens without a provider use the same instance.
 */
export function useI18n() {
  const ctx = useContext(I18nContext);
  const i18n = ctx?.i18n ?? i18nFor();
  const overrides = useContext(ContentContext);
  const t = /** @type {import('i18next').TFunction} */ (/** @type {unknown} */ ((/** @type {string} */ key, /** @type {any} */ opts) => {
    const v = overrides[key];
    if (v === undefined || v === '') return i18n.t(key, opts);
    return typeof v === 'string' ? fill(v, opts) : v;
  }));
  return { t, locale: /** @type {Locale} */ ('en'), lp: (/** @type {string} */ path) => path };
}

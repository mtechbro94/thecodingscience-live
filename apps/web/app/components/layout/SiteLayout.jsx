import { useEffect } from 'react';
import { Outlet, useLoaderData, useLocation } from 'react-router';
import { loadOr } from '~/lib/loaders';
import { I18nextProvider } from 'react-i18next';
import { alternatePath, i18nFor, localeFromPath, stripLocale } from '~/i18n';
import { SiteHeader } from './SiteHeader.jsx';
import { SiteFooter } from './SiteFooter.jsx';
import { WhatsAppButton } from './WhatsAppButton.jsx';

const ORIGIN = 'https://thecodingscience.com';

/** Public site settings for the whole public area (WhatsApp number today). Cached by the API for 5 minutes. */
export async function loader() {
  return (await loadOr('/settings/public', { data: {} })).data;
}

/** Public pages in English or Hindi (/hi/…). Also renders canonical + hreflang links, which React hoists into <head>. */
export default function SiteLayout() {
  const { pathname } = useLocation();
  const settings = /** @type {Record<string, any> | undefined} */ (useLoaderData());
  const locale = localeFromPath(pathname);
  const i18n = i18nFor(locale);
  const en = stripLocale(pathname);
  const hi = locale === 'hi' ? pathname : alternatePath(pathname);
  // Remember the language so checkout opens in the one the learner was just reading.
  useEffect(() => { try { localStorage.setItem('tcs.lang', locale); } catch { /* storage blocked */ } }, [locale]);
  return (
    <I18nextProvider i18n={i18n}>
      <link rel="canonical" href={ORIGIN + pathname} />
      {hi !== en && (
        <>
          <link rel="alternate" hrefLang="en" href={ORIGIN + en} />
          <link rel="alternate" hrefLang="hi" href={ORIGIN + hi} />
          <link rel="alternate" hrefLang="x-default" href={ORIGIN + en} />
        </>
      )}
      <meta property="og:url" content={ORIGIN + pathname} />
      <meta property="og:locale" content={locale === 'hi' ? 'hi_IN' : 'en_IN'} />
      <div className="flex min-h-dvh flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2">{i18n.t('skip')}</a>
        <SiteHeader />
        <main id="main" className="flex-1"><Outlet /></main>
        <SiteFooter />
        <WhatsAppButton number={settings?.whatsapp_number || settings?.contact_phone} />
      </div>
    </I18nextProvider>
  );
}

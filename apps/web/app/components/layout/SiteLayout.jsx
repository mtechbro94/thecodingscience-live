import { useEffect } from 'react';
import { Outlet, useLoaderData, useLocation } from 'react-router';
import { loadOr } from '~/lib/loaders';
import { I18nextProvider } from 'react-i18next';
import { alternatePath, ContentContext, i18nFor, localeFromPath, stripLocale, withLocale } from '~/i18n';
import { SiteHeader } from './SiteHeader.jsx';
import { SiteFooter } from './SiteFooter.jsx';
import { WhatsAppButton } from './WhatsAppButton.jsx';

const ORIGIN = 'https://thecodingscience.com';

/** Site settings and admin-edited text for the whole public area. Cached by the API for a few minutes.
 * @param {{ request: Request }} args */
export async function loader({ request }) {
  const [settings, content] = await Promise.all([loadOr('/settings/public', { data: {} }), loadOr(withLocale('/content', request), { data: {} })]);
  return { settings: settings.data, content: content.data };
}

/** Public pages in English or Hindi (/hi/…). Also renders canonical + hreflang links, which React hoists into <head>. */
export default function SiteLayout() {
  const { pathname } = useLocation();
  const { settings, content } = /** @type {{ settings: Record<string, any>, content: Record<string, unknown> }} */ (useLoaderData());
  const locale = localeFromPath(pathname);
  const i18n = i18nFor(locale);
  const en = stripLocale(pathname);
  const hi = locale === 'hi' ? pathname : alternatePath(pathname);
  // Remember the language so checkout opens in the one the learner was just reading.
  useEffect(() => { try { localStorage.setItem('tcs.lang', locale); } catch { /* storage blocked */ } }, [locale]);
  return (
    <I18nextProvider i18n={i18n}>
      <ContentContext.Provider value={content}>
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
      </ContentContext.Provider>
    </I18nextProvider>
  );
}

import { Outlet, useLoaderData, useLocation } from 'react-router';
import { loadOr } from '~/lib/loaders';
import { I18nextProvider } from 'react-i18next';
import { ContentContext, i18nFor } from '~/i18n';
import { SiteHeader } from './SiteHeader.jsx';
import { SiteFooter } from './SiteFooter.jsx';
import { WhatsAppButton } from './WhatsAppButton.jsx';

const ORIGIN = 'https://thecodingscience.com';

/** Site settings and admin-edited text for the whole public area. Cached by the API for a few minutes. */
export async function loader() {
  const [settings, content] = await Promise.all([loadOr('/settings/public', { data: {} }), loadOr('/content', { data: {} })]);
  return { settings: settings.data, content: content.data };
}

/** Public pages. Also renders the canonical link, which React hoists into <head>. */
export default function SiteLayout() {
  const { pathname } = useLocation();
  const { settings, content } = /** @type {{ settings: Record<string, any>, content: Record<string, unknown> }} */ (useLoaderData());
  const i18n = i18nFor();
  return (
    <I18nextProvider i18n={i18n}>
      <ContentContext.Provider value={content}>
      <link rel="canonical" href={ORIGIN + pathname} />
      <meta property="og:url" content={ORIGIN + pathname} />
      <div className="flex min-h-dvh flex-col print:min-h-0">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-brand-700 focus:px-4 focus:py-2 focus:text-white">{i18n.t('skip')}</a>
        <SiteHeader />
        <main id="main" tabIndex={-1} className="flex-1 outline-none"><div key={pathname} className="page-in"><Outlet /></div></main>
        <SiteFooter socials={settings?.socials} />
        <WhatsAppButton number={settings?.whatsapp_number || settings?.contact_phone} />
      </div>
      </ContentContext.Provider>
    </I18nextProvider>
  );
}

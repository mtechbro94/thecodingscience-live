import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { Outlet, useLoaderData, useLocation, useNavigation } from 'react-router';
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
  const navigation = useNavigation();
  const [showTop, setShowTop] = useState(false);
  const { settings, content } = /** @type {{ settings: Record<string, any>, content: Record<string, unknown> }} */ (useLoaderData());
  const i18n = i18nFor();

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 520);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <I18nextProvider i18n={i18n}>
      <ContentContext.Provider value={content}>
      <link rel="canonical" href={ORIGIN + pathname} />
      <meta property="og:url" content={ORIGIN + pathname} />
      {navigation.state === 'loading' && (
        <div aria-hidden="true" className="fixed inset-x-0 top-0 z-50 h-0.5 bg-brand-500 animate-pulse" />
      )}
      <div className="flex min-h-dvh flex-col print:min-h-0">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-brand-700 focus:px-4 focus:py-2 focus:text-white">{i18n.t('skip')}</a>
        <SiteHeader />
        <main id="main" tabIndex={-1} className="flex-1 outline-none"><div key={pathname} className="page-in"><Outlet /></div></main>
        <SiteFooter socials={settings?.socials} />
        {showTop && (
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Back to top"
            className="fixed bottom-5 left-5 z-30 grid size-10 place-items-center rounded-full border border-slate-900/15 bg-white/95 text-slate-700 shadow-lg backdrop-blur transition-transform hover:-translate-y-0.5 print:hidden dark:border-white/15 dark:bg-slate-900/95 dark:text-slate-200"
          >
            <ArrowUp aria-hidden="true" className="size-4" />
          </button>
        )}
        <WhatsAppButton number={settings?.whatsapp_number || settings?.contact_phone} />
      </div>
      </ContentContext.Provider>
    </I18nextProvider>
  );
}

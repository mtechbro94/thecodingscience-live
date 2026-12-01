import { useLoaderData } from 'react-router';
import { I18nextProvider } from 'react-i18next';
import { DashShell, DashLoading } from '~/components/layout/DashShell';
import { requireRole } from '~/features/auth/session';
import { i18nFor } from '~/i18n';

export const meta = () => [{ title: 'My learning · The Coding Science' }, { name: 'robots', content: 'noindex' }];

/** Client-rendered area: the guard runs in the browser against GET /auth/me. @param {{ request: Request }} args */
export async function clientLoader({ request }) {
  return { user: await requireRole('student', request) };
}

export const HydrateFallback = DashLoading;

/** The student area follows the language set on the learner's profile (staff areas stay English). */
export default function StudentLayout() {
  const { user } = useLoaderData();
  const i18n = i18nFor(user.locale === 'hi' ? 'hi' : 'en');
  const t = i18n.t;
  const nav = [
    { to: '/dashboard', label: t('dash.nav.learning'), end: true }, { to: '/dashboard/orders', label: t('dash.nav.orders') },
    { to: '/dashboard/notifications', label: t('dash.nav.notifications') }, { to: '/dashboard/profile', label: t('dash.nav.profile') },
  ];
  return (
    <I18nextProvider i18n={i18n}>
      <div lang={i18n.language} className="contents"><DashShell user={user} title={t('dash.nav.learning')} nav={nav} /></div>
    </I18nextProvider>
  );
}

import { Link, Outlet, useLoaderData } from 'react-router';
import { DashLoading } from '~/components/layout/DashShell';
import { I18nextProvider } from 'react-i18next';
import { requireRole } from '~/features/auth/session';
import { i18nFor, learnerLocale } from '~/i18n';

export const meta = () => [{ title: 'Checkout · The Coding Science' }, { name: 'robots', content: 'noindex' }];

/** @param {{ request: Request }} args */
export async function clientLoader({ request }) {
  return { user: await requireRole('student', request) };
}
export const HydrateFallback = DashLoading;

export default function CheckoutLayout() {
  const { user } = useLoaderData();
  const i18n = i18nFor(learnerLocale(user));
  const t = i18n.t;
  return (
    <I18nextProvider i18n={i18n}>
    <div className="min-h-dvh" lang={i18n.language}>
      <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4">
          <Link to="/" className="flex items-center gap-2 font-extrabold"><span className="grid size-8 place-items-center rounded-lg bg-brand-600 text-sm text-white">TCS</span>{t('checkout.title')}</Link>
          <span className="flex items-center gap-1.5 text-sm text-slate-500"><svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>{t('checkout.secure')}</span>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-4 py-10"><Outlet context={{ user }} /></main>
    </div>
    </I18nextProvider>
  );
}

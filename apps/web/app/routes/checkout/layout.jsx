import { Link, Outlet, useLoaderData, useLocation } from 'react-router';
import { Check } from 'lucide-react';
import { DashLoading } from '~/components/layout/DashShell';
import { I18nextProvider } from 'react-i18next';
import { requireRole } from '~/features/auth/session';
import { i18nFor } from '~/i18n';
import { LogoMark } from '~/components/layout/Logo';
import { cn } from '~/lib/cn';

export const meta = () => [{ title: 'Checkout · The Coding Science' }, { name: 'robots', content: 'noindex' }];

/** @param {{ request: Request }} args */
export async function clientLoader({ request }) {
  return { user: await requireRole('student', request) };
}
export const HydrateFallback = DashLoading;

const STEPS = ['Review Order', 'Payment / UPI', 'Confirmed'];

export default function CheckoutLayout() {
  const { user } = useLoaderData();
  const { pathname } = useLocation();
  const i18n = i18nFor();
  const t = i18n.t;
  const activeStep = pathname.includes('/success') || pathname.includes('/failed') ? 2 : pathname.includes('/upi') ? 1 : 0;

  return (
    <I18nextProvider i18n={i18n}>
    <div className="min-h-dvh" lang={i18n.language}>
      <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4">
          <Link to="/" className="flex items-center gap-2 font-extrabold"><LogoMark />{t('checkout.title')}</Link>
          <span className="flex items-center gap-1.5 text-sm text-slate-500"><svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>{t('checkout.secure')}</span>
        </div>
        <div className="border-t border-slate-100 bg-slate-50/70 dark:border-slate-800/80 dark:bg-slate-950/50">
          <ol className="mx-auto flex max-w-4xl items-center gap-2 px-4 py-2.5 text-xs font-medium">
            {STEPS.map((label, idx) => {
              const done = idx < activeStep;
              const current = idx === activeStep;
              return (
                <li key={label} className="flex items-center gap-2">
                  {idx > 0 && <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">/</span>}
                  <span className={cn('inline-flex items-center gap-1.5', current ? 'font-bold text-brand-700 dark:text-brand-300' : done ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-500')}>
                    <span className={cn('grid size-5 place-items-center rounded-full text-[11px]', done ? 'bg-emerald-600 text-white' : current ? 'bg-brand-700 text-white dark:bg-brand-400 dark:text-slate-950' : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400')}>
                      {done ? <Check aria-hidden="true" className="size-3" /> : idx + 1}
                    </span>
                    {label}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-4 py-10"><Outlet context={{ user }} /></main>
    </div>
    </I18nextProvider>
  );
}

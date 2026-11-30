import { useEffect } from 'react';
import { Link, useLoaderData, useLocation, useRevalidator } from 'react-router';
import { Check } from 'lucide-react';
import { Alert, Button, Card } from '~/components/ui';
import { api } from '~/lib/api';
import { formatINR } from '~/lib/format';
import { useLiveEvent } from '~/features/realtime/socket';
import { useI18n, withLearnerLocale } from '~/i18n';

/** @param {{ params: { id: string } }} args */
export async function clientLoader({ params }) {
  return (await api(withLearnerLocale(`/checkout/orders/${params.id}`))).data;
}

/** Success and failure pages for an order. Updates live on payment.verified, with a slow poll as fallback. */
export default function OrderResult() {
  const { t, locale } = useI18n();
  const order = useLoaderData();
  const failed = useLocation().pathname.endsWith('/failed');
  const { revalidate } = useRevalidator();
  const waiting = order.status === 'pending' && !failed;

  useLiveEvent('payment.verified', (p) => { if (p.orderId === order.id) revalidate(); });
  useEffect(() => {
    if (!waiting) return;
    const timer = setInterval(revalidate, 15000); // fallback when the socket is unavailable
    return () => clearInterval(timer);
  }, [waiting, revalidate]);

  if (order.status === 'paid') {
    return (
      <Card className="mx-auto max-w-lg text-center">
        <div aria-hidden="true" className="mx-auto grid size-14 place-items-center rounded-full bg-emerald-100 text-emerald-700"><Check className="size-7" strokeWidth={2.5} /></div>
        <h1 className="mt-4 text-2xl font-extrabold">{t('checkout.enrolled')}</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">{t('checkout.orderLine', { title: order.itemTitle, amount: formatINR(order.total), id: order.id })}</p>
        <p className="mt-1 text-sm text-slate-500">{t('checkout.receipt')}</p>
        <Button to="/dashboard" size="lg" className="mt-6">{t('checkout.start')}</Button>
      </Card>
    );
  }
  if (failed) {
    return (
      <Card className="mx-auto max-w-lg text-center">
        <h1 className="text-2xl font-extrabold">{t('checkout.failedTitle')}</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">{t('checkout.failedBody')}</p>
        <div className="mt-6 flex justify-center gap-3">
          <Button to={`/checkout/orders/${order.id}/success`} variant="secondary">{t('checkout.checkAgain')}</Button>
          <Button to={locale === 'hi' ? '/hi/courses' : '/courses'}>{t('checkout.backCourses')}</Button>
        </div>
      </Card>
    );
  }
  return (
    <Card className="mx-auto max-w-lg text-center">
      <h1 className="text-2xl font-extrabold">{t('checkout.confirming')}</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-400" role="status">
        {order.payment?.method === 'upi' ? t('checkout.confirmingUpi') : t('checkout.confirmingCard')}
      </p>
      {order.payment?.status === 'rejected' && <Alert tone="danger" className="mt-4">{t('checkout.rejected')}</Alert>}
      <Link to="/dashboard" className="mt-6 inline-block font-semibold text-brand-600">{t('checkout.goDashboard')}</Link>
    </Card>
  );
}

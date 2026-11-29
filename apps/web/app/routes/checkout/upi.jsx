import { useState } from 'react';
import { Link, useLoaderData, useNavigate } from 'react-router';
import { upiSubmitSchema } from '@tcs/shared';
import { Alert, Button, Card, Input } from '~/components/ui';
import { useApiForm } from '~/features/auth/useApiForm';
import { api } from '~/lib/api';
import { formatINR } from '~/lib/format';
import { useLiveEvent } from '~/features/realtime/socket';
import { useI18n, withLearnerLocale } from '~/i18n';

/** @param {{ params: { id: string } }} args */
export async function clientLoader({ params }) {
  return (await api(withLearnerLocale(`/checkout/orders/${params.id}`))).data;
}

export default function UpiPayment() {
  const { t } = useI18n();
  const order = useLoaderData();
  const navigate = useNavigate();
  const [submitted, setSubmitted] = useState(order.payment?.status === 'submitted');
  useLiveEvent('payment.verified', (p) => { if (p.orderId === order.id) navigate(`/checkout/orders/${order.id}/success`); });
  const [copied, setCopied] = useState(false);
  const { form, onSubmit, formError, fieldError, submitting } = useApiForm(upiSubmitSchema, async (values) => {
    const res = await api(`/checkout/orders/${order.id}/upi`, { body: values });
    if (res.data.status === 'paid') navigate(`/checkout/orders/${order.id}/success`);
    else setSubmitted(true);
  });

  if (order.status === 'paid') {
    return <Card><Alert tone="success">{t('checkout.alreadyPaid')}</Alert><Link to="/dashboard" className="mt-4 inline-block font-semibold text-brand-600">{t('checkout.goCourses')}</Link></Card>;
  }
  if (submitted) {
    return (
      <Card className="text-center">
        <h1 className="text-2xl font-extrabold">{t('checkout.submittedTitle')}</h1>
        <p className="mt-3 text-slate-600 dark:text-slate-400">{t('checkout.submittedBody')}</p>
        <Button to={`/checkout/orders/${order.id}/success`} className="mt-6">{t('checkout.track')}</Button>
      </Card>
    );
  }

  const upi = order.upi;
  return (
    <div className="grid gap-8 md:grid-cols-2">
      <Card className="text-center">
        <h1 className="text-xl font-extrabold">{t('checkout.payUpi', { amount: formatINR(upi.amountPaise) })}</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{order.itemTitle}</p>
        <img src={upi.qr} alt={t('checkout.qrAlt', { amount: formatINR(upi.amountPaise), payee: upi.payee })} className="mx-auto mt-6 size-56 rounded-xl bg-white p-2 ring-1 ring-slate-200" />
        <a href={upi.link} className="mt-4 inline-block font-semibold text-brand-600 underline md:hidden">{t('checkout.openApp')}</a>
        <div className="mt-6 flex items-center justify-center gap-2 text-sm">
          <span>{t('checkout.upiId')} <strong>{upi.upiId}</strong></span>
          <button type="button" className="rounded-lg px-2 py-1 font-semibold text-brand-600 ring-1 ring-slate-200 dark:ring-slate-700"
            onClick={() => navigator.clipboard?.writeText(upi.upiId).then(() => setCopied(true))}>{copied ? t('checkout.copied') : t('checkout.copy')}</button>
        </div>
      </Card>
      <Card>
        <h2 className="font-bold">{t('checkout.after')}</h2>
        <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-slate-600 dark:text-slate-400">
          <li>{t('checkout.step1', { amount: formatINR(upi.amountPaise) })}</li>
          <li>{t('checkout.step2')}</li>
          <li>{t('checkout.step3')}</li>
        </ol>
        <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
          {formError && <Alert tone="danger">{formError}</Alert>}
          <Input label={t('checkout.utr')} inputMode="text" autoComplete="off" error={fieldError('utr')} {...form.register('utr')} />
          <Button type="submit" className="w-full" disabled={submitting}>{submitting ? t('checkout.submitting') : t('checkout.submit')}</Button>
        </form>
      </Card>
    </div>
  );
}

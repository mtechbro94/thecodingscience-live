import { useState } from 'react';
import { Link, useLoaderData, useNavigate } from 'react-router';
import { upiSubmitSchema } from '@tcs/shared';
import { Alert, Button, Card, Input } from '~/components/ui';
import { useApiForm } from '~/features/auth/useApiForm';
import { api } from '~/lib/api';
import { formatINR } from '~/lib/format';
import { useLiveEvent } from '~/features/realtime/socket';

/** @param {{ params: { id: string } }} args */
export async function clientLoader({ params }) {
  return (await api(`/checkout/orders/${params.id}`)).data;
}

export default function UpiPayment() {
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
    return <Card><Alert tone="success">This order is already paid.</Alert><Link to="/dashboard" className="mt-4 inline-block font-semibold text-brand-600">Go to my courses</Link></Card>;
  }
  if (submitted) {
    return (
      <Card className="text-center">
        <h1 className="text-2xl font-extrabold">Payment submitted</h1>
        <p className="mt-3 text-slate-600 dark:text-slate-400">We're checking your UTR against our bank statement. You'll get an email as soon as it's confirmed, usually within a few hours.</p>
        <Button to={`/checkout/orders/${order.id}/success`} className="mt-6">Track status</Button>
      </Card>
    );
  }

  const upi = order.upi;
  return (
    <div className="grid gap-8 md:grid-cols-2">
      <Card className="text-center">
        <h1 className="text-xl font-extrabold">Pay {formatINR(upi.amountPaise)} by UPI</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{order.itemTitle}</p>
        <img src={upi.qr} alt={`UPI QR code to pay ${formatINR(upi.amountPaise)} to ${upi.payee}`} className="mx-auto mt-6 size-56 rounded-xl bg-white p-2 ring-1 ring-slate-200" />
        <a href={upi.link} className="mt-4 inline-block font-semibold text-brand-600 underline md:hidden">Open in a UPI app</a>
        <div className="mt-6 flex items-center justify-center gap-2 text-sm">
          <span>UPI ID: <strong>{upi.upiId}</strong></span>
          <button type="button" className="rounded-lg px-2 py-1 font-semibold text-brand-600 ring-1 ring-slate-200 dark:ring-slate-700"
            onClick={() => navigator.clipboard?.writeText(upi.upiId).then(() => setCopied(true))}>{copied ? 'Copied' : 'Copy'}</button>
        </div>
      </Card>
      <Card>
        <h2 className="font-bold">After paying</h2>
        <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-slate-600 dark:text-slate-400">
          <li>Pay exactly {formatINR(upi.amountPaise)} using any UPI app.</li>
          <li>Find the 12-digit UTR / UPI reference number in the app's payment details.</li>
          <li>Enter it below. Exact matches are confirmed automatically.</li>
        </ol>
        <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
          {formError && <Alert tone="danger">{formError}</Alert>}
          <Input label="UTR / reference number" inputMode="text" autoComplete="off" error={fieldError('utr')} {...form.register('utr')} />
          <Button type="submit" className="w-full" disabled={submitting}>{submitting ? 'Submitting…' : 'Submit payment'}</Button>
        </form>
      </Card>
    </div>
  );
}

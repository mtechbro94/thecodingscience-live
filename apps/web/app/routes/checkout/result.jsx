import { useEffect } from 'react';
import { Link, useLoaderData, useLocation, useRevalidator } from 'react-router';
import { Alert, Button, Card } from '~/components/ui';
import { api } from '~/lib/api';
import { formatINR } from '~/lib/format';
import { useLiveEvent } from '~/features/realtime/socket';

/** @param {{ params: { id: string } }} args */
export async function clientLoader({ params }) {
  return (await api(`/checkout/orders/${params.id}`)).data;
}

/** Success and failure pages for an order. Updates live on payment.verified, with a slow poll as fallback. */
export default function OrderResult() {
  const order = useLoaderData();
  const failed = useLocation().pathname.endsWith('/failed');
  const { revalidate } = useRevalidator();
  const waiting = order.status === 'pending' && !failed;

  useLiveEvent('payment.verified', (p) => { if (p.orderId === order.id) revalidate(); });
  useEffect(() => {
    if (!waiting) return;
    const t = setInterval(revalidate, 15000); // fallback when the socket is unavailable
    return () => clearInterval(t);
  }, [waiting, revalidate]);

  if (order.status === 'paid') {
    return (
      <Card className="mx-auto max-w-lg text-center">
        <div aria-hidden="true" className="mx-auto grid size-14 place-items-center rounded-full bg-emerald-100 text-2xl text-emerald-700">✓</div>
        <h1 className="mt-4 text-2xl font-extrabold">You're enrolled!</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">{order.itemTitle} · {formatINR(order.total)} · Order #{order.id}</p>
        <p className="mt-1 text-sm text-slate-500">A receipt is on its way to your email.</p>
        <Button to="/dashboard" size="lg" className="mt-6">Start learning</Button>
      </Card>
    );
  }
  if (failed) {
    return (
      <Card className="mx-auto max-w-lg text-center">
        <h1 className="text-2xl font-extrabold">Payment didn't go through</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">If money was deducted, it will be confirmed automatically within a few minutes or refunded by your bank.</p>
        <div className="mt-6 flex justify-center gap-3">
          <Button to={`/checkout/orders/${order.id}/success`} variant="secondary">Check again</Button>
          <Button to="/courses">Back to courses</Button>
        </div>
      </Card>
    );
  }
  return (
    <Card className="mx-auto max-w-lg text-center">
      <h1 className="text-2xl font-extrabold">Confirming your payment…</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-400" role="status">
        {order.payment?.method === 'upi' ? "We're matching your UTR. This page updates automatically, and we'll email you when it's done." : 'This usually takes a few seconds.'}
      </p>
      {order.payment?.status === 'rejected' && <Alert tone="danger" className="mt-4">We couldn't verify that UTR. Please contact support with your payment screenshot.</Alert>}
      <Link to="/dashboard" className="mt-6 inline-block font-semibold text-brand-600">Go to my dashboard</Link>
    </Card>
  );
}

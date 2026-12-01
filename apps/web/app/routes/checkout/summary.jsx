import { useState } from 'react';
import { Link, useLoaderData, useNavigate, useParams, useSearchParams } from 'react-router';
import { Alert, Button, Card } from '~/components/ui';
import { api, ApiRequestError } from '~/lib/api';
import { ensureCsrf } from '~/features/auth/session';
import { openRazorpay } from '~/features/checkout/razorpay';
import { emiOffer } from '@tcs/shared';
import { formatDateTime, formatINR } from '~/lib/format';
import { cn } from '~/lib/cn';
import { useI18n, withLearnerLocale } from '~/i18n';

const TYPES = ['course', 'career_track', 'combo'];

/** @param {{ params: { type: string, slug: string } }} args */
export async function clientLoader({ params }) {
  if (!TYPES.includes(params.type)) throw new Response('Not found', { status: 404 });
  await ensureCsrf();
  const [options, quote] = await Promise.all([
    api('/checkout/options'),
    api(withLearnerLocale('/checkout/quote'), { body: { itemType: params.type, slug: params.slug } }).catch((e) => ({ error: e })),
  ]);
  return { options: options.data, quote: quote.data ?? null, error: quote.error ? quote.error.message : null };
}

export default function CheckoutSummary() {
  const { t, locale } = useI18n();
  const { options, quote: initial, error } = useLoaderData();
  const [search] = useSearchParams();
  const { type, slug } = useParams();
  const navigate = useNavigate();
  const [quote, setQuote] = useState(initial);
  const [code, setCode] = useState('');
  const [couponError, setCouponError] = useState('');
  const [method, setMethod] = useState(options.razorpay ? 'razorpay' : 'upi');
  const [payError, setPayError] = useState('');
  const [busy, setBusy] = useState(false);
  /** @type {any[]} */
  const batches = initial?.batches ?? [];
  const [batchId, setBatchId] = useState(() => {
    const wanted = Number(search.get('batch'));
    const open = batches.filter((b) => b.seats_left !== 0);
    return (open.find((b) => b.id === wanted) ?? (open.length === 1 ? open[0] : null))?.id ?? null;
  });
  const needsBatch = batches.some((b) => b.seats_left !== 0);
  const emi = quote ? emiOffer(quote.total, options.emi) : null;
  const emiText = emi ? (emi.monthlyPaise ? t('course.emiNoCost', { amount: formatINR(emi.monthlyPaise) }) : t('course.emiAvailable')) : '';

  if (!quote) {
    return <Card><Alert tone="danger">{error ?? t('checkout.unavailable')}</Alert><Link to="/dashboard" className="mt-4 inline-block font-semibold text-brand-600">{t('checkout.goDashboard')}</Link></Card>;
  }

  const applyCoupon = async (/** @type {string} */ value) => {
    setCouponError('');
    try {
      const res = await api(withLearnerLocale('/checkout/quote'), { body: { itemType: type, slug, couponCode: value } });
      setQuote(res.data);
    } catch (err) {
      setCouponError(err instanceof ApiRequestError ? (err.fields?.couponCode?.[0] ?? err.message) : t('checkout.couponFailed'));
    }
  };

  const pay = async () => {
    if (needsBatch && !batchId) { setPayError(t('classes.chooseBatch')); document.getElementById('batch-picker')?.scrollIntoView({ behavior: 'smooth' }); return; }
    setBusy(true);
    setPayError('');
    try {
      const { data } = await api('/checkout/orders', { body: { itemType: type, slug, couponCode: quote.coupon?.code ?? '', method, ...(batchId ? { batchId } : {}) } });
      if (data.status === 'paid') return navigate(`/checkout/orders/${data.orderId}/success`);
      if (data.upi) return navigate(`/checkout/orders/${data.orderId}/upi`);
      try {
        const r = await openRazorpay(data.razorpay);
        await api('/checkout/razorpay/verify', {
          body: { orderId: data.orderId, razorpayOrderId: r.razorpay_order_id, razorpayPaymentId: r.razorpay_payment_id, razorpaySignature: r.razorpay_signature },
        });
        navigate(`/checkout/orders/${data.orderId}/success`);
      } catch (err) {
        if (/** @type {any} */ (err).dismissed) setPayError(t('checkout.cancelled'));
        else navigate(`/checkout/orders/${data.orderId}/failed`);
      }
    } catch (err) {
      setPayError(err instanceof Error ? err.message : t('checkout.error'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-8 md:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        <Card>
          <p className="text-sm font-semibold text-slate-500">{t(`checkout.type.${type}`)}</p>
          <h1 className="mt-1 text-2xl font-extrabold">{quote.item.title}</h1>
          {quote.item.courseCount > 1 && <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{t('checkout.includes', { count: quote.item.courseCount })}</p>}
        </Card>
        {batches.length > 0 && (
          <Card id="batch-picker">
            <h2 className="font-bold">{t('classes.chooseBatch')}</h2>
            <div className="mt-4 grid gap-3" role="radiogroup" aria-label={t('classes.chooseBatch')}>
              {batches.map((b) => {
                const full = b.seats_left === 0;
                return (
                  <label key={b.id} className={cn('flex gap-3 rounded-xl p-4 ring-1', full ? 'cursor-not-allowed opacity-60 ring-slate-200 dark:ring-slate-700' : 'cursor-pointer',
                    !full && (batchId === b.id ? 'bg-brand-50 ring-brand-500 dark:bg-brand-900/30' : 'ring-slate-200 dark:ring-slate-700'))}>
                    <input type="radio" name="batch" value={b.id} disabled={full} checked={batchId === b.id} onChange={() => setBatchId(b.id)} className="mt-1 accent-brand-600" />
                    <span className="min-w-0">
                      <span className="block font-semibold">{b.name}</span>
                      <span className="block text-sm text-slate-600 dark:text-slate-400">{t('classes.starts', { date: formatDateTime(b.starts_at, locale) })}{b.schedule ? ` · ${b.schedule}` : ''}</span>
                      <span className="text-xs font-semibold text-slate-500">{full ? t('classes.full') : b.seats_left != null ? t('classes.seatsLeft', { count: b.seats_left }) : ''}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </Card>
        )}
        <Card>
          <h2 className="font-bold">{t('checkout.method')}</h2>
          <div className="mt-4 grid gap-3" role="radiogroup" aria-label={t('checkout.method')}>
            {[
              ['razorpay', t('checkout.razorpay'), emiText ? `${t('checkout.razorpayHint')} ${emiText}.` : t('checkout.razorpayHint'), options.razorpay],
              ['upi', t('checkout.upi'), t('checkout.upiHint'), true],
            ].filter(([, , , on]) => on).map(([value, label, hint]) => (
              <label key={String(value)} className={cn('flex cursor-pointer gap-3 rounded-xl p-4 ring-1', method === value ? 'bg-brand-50 ring-brand-500 dark:bg-brand-900/30' : 'ring-slate-200 dark:ring-slate-700')}>
                <input type="radio" name="method" value={String(value)} checked={method === value} onChange={() => setMethod(String(value))} className="mt-1 accent-brand-600" />
                <span><span className="block font-semibold">{label}</span><span className="text-sm text-slate-600 dark:text-slate-400">{hint}</span></span>
              </label>
            ))}
          </div>
        </Card>
      </div>
      <aside>
        <Card className="space-y-4">
          <form onSubmit={(e) => { e.preventDefault(); applyCoupon(code); }} className="flex gap-2">
            <label htmlFor="coupon" className="sr-only">{t('checkout.coupon')}</label>
            <input id="coupon" value={code} onChange={(e) => setCode(e.target.value)} placeholder={t('checkout.coupon')} aria-invalid={couponError ? true : undefined}
              className="h-10 min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 text-sm uppercase dark:border-slate-700 dark:bg-slate-950" />
            <Button type="submit" variant="secondary" disabled={!code.trim()}>{t('checkout.apply')}</Button>
          </form>
          {couponError && <p className="text-sm text-danger">{couponError}</p>}
          {quote.coupon && <p className="flex justify-between text-sm text-emerald-700 dark:text-emerald-300">{t('checkout.couponApplied', { code: quote.coupon.code })} <button type="button" className="underline" onClick={() => { setCode(''); applyCoupon(''); }}>{t('checkout.remove')}</button></p>}
          <dl className="space-y-2 border-t border-slate-200 pt-4 text-sm dark:border-slate-800">
            <div className="flex justify-between"><dt>{t('checkout.price')}</dt><dd>{formatINR(quote.subtotal)}</dd></div>
            {quote.discount > 0 && <div className="flex justify-between text-emerald-700 dark:text-emerald-300"><dt>{t('checkout.discount')}</dt><dd>−{formatINR(quote.discount)}</dd></div>}
            <div className="flex justify-between border-t border-slate-200 pt-2 text-lg font-extrabold dark:border-slate-800"><dt>{t('checkout.total')}</dt><dd>{formatINR(quote.total)}</dd></div>
          </dl>
          {payError && <Alert tone="danger">{payError}</Alert>}
          <Button size="lg" className="w-full" onClick={pay} disabled={busy}>{busy ? t('checkout.wait') : quote.total === 0 ? t('checkout.free') : t('checkout.pay', { amount: formatINR(quote.total) })}</Button>
        </Card>
      </aside>
    </div>
  );
}

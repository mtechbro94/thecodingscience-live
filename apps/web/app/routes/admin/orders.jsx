import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { ORDER_STATUSES, PAYMENT_METHODS } from '@tcs/shared';
import { Card } from '~/components/ui';
import { DashHeader, DataState, DataTable, Drawer, ListToolbar, Pager, StatusBadge } from '~/components/dash';
import { qs, useApi } from '~/features/dash/useApi';
import { formatDate, formatINR } from '~/lib/format';

/** All orders with filters (status, method) and search by email, name, order id or UTR. */
export default function AdminOrders() {
  const [params] = useSearchParams();
  const list = useApi(`/admin/orders${qs(Object.fromEntries(['q', 'status', 'method', 'page'].map((k) => [k, params.get(k)])))}`);
  const [open, setOpen] = useState(/** @type {number | null} */ (null));
  const detail = useApi(open ? `/admin/orders/${open}` : null);
  /** @type {any[]} */
  const rows = /** @type {any} */ (list.data) ?? [];
  /** @type {any} */
  const o = detail.data;
  return (
    <>
      <DashHeader title="Orders" />
      <ListToolbar placeholder="Email, name, order # or UTR" filters={[
        { name: 'status', label: 'Status', options: [...ORDER_STATUSES] },
        { name: 'method', label: 'Method', options: PAYMENT_METHODS.map((m) => [m, m === 'upi' ? 'UPI' : 'Razorpay']) },
      ]} />
      <DataState loading={list.loading} error={list.error} onRetry={list.reload} empty={!rows.length} emptyText="No orders match.">
        <DataTable rows={rows} onRowClick={(r) => setOpen(r.id)} columns={[
          { key: 'id', label: 'Order', render: (r) => `#${r.id}` },
          { key: 'user_name', label: 'Student', render: (r) => <span>{r.user_name}<span className="block text-xs text-slate-500">{r.user_email}</span></span> },
          { key: 'item_title', label: 'Item' },
          { key: 'total_paise', label: 'Total', render: (r) => formatINR(r.total_paise) },
          { key: 'method', label: 'Method', render: (r) => (r.method === 'upi' ? 'UPI' : r.method === 'razorpay' ? 'Razorpay' : '—') },
          { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          { key: 'created_at', label: 'Date', render: (r) => formatDate(r.created_at) },
        ]} />
        <Pager meta={list.meta} />
      </DataState>

      <Drawer open={!!open} title={`Order #${open}`} onClose={() => setOpen(null)}>
        <DataState loading={detail.loading} error={detail.error} empty={!o}>
          {o && (
            <div className="space-y-5 text-sm">
              <div className="flex items-center gap-2"><StatusBadge status={o.status} /><span className="text-slate-500">placed {formatDate(o.created_at)}{o.paid_at && `, paid ${formatDate(o.paid_at)}`}</span></div>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2">
                <dt className="text-slate-500">Student</dt><dd><Link to={`/admin/users?q=${encodeURIComponent(o.user_email)}`} className="font-semibold hover:underline">{o.user_name}</Link><br />{o.user_email}</dd>
                <dt className="text-slate-500">Item</dt><dd>{o.item_title} <span className="text-slate-500">({o.item_type.replace('_', ' ')})</span></dd>
                <dt className="text-slate-500">Subtotal</dt><dd>{formatINR(o.subtotal_paise)}</dd>
                <dt className="text-slate-500">Discount</dt><dd>{o.discount_paise ? `−${formatINR(o.discount_paise)}${o.coupon_code ? ` (${o.coupon_code})` : ''}` : '—'}</dd>
                <dt className="font-semibold">Total</dt><dd className="font-semibold">{formatINR(o.total_paise)}</dd>
              </dl>
              <section>
                <h3 className="mb-2 font-bold">Payments</h3>
                {o.payments.length === 0 ? <p className="text-slate-500">No payment (free order).</p> : (
                  <ul className="space-y-2">
                    {o.payments.map((/** @type {any} */ p) => (
                      <li key={p.id}><Card className="p-3">
                        <div className="flex items-center justify-between"><span className="font-semibold">{p.method === 'upi' ? 'UPI' : 'Razorpay'} · {formatINR(p.amount_paise)}</span><StatusBadge status={p.status} /></div>
                        {p.utr && <p className="mt-1 font-mono">UTR {p.utr}</p>}
                        {p.provider_payment_id && <p className="mt-1 font-mono text-xs">{p.provider_payment_id}</p>}
                        {p.verified_at && <p className="mt-1 text-xs text-slate-500">{p.status === 'rejected' ? 'Rejected' : 'Verified'} {formatDate(p.verified_at)}{p.verified_by_name && ` by ${p.verified_by_name}`}</p>}
                      </Card></li>
                    ))}
                  </ul>
                )}
              </section>
              {o.enrollments.length > 0 && (
                <section>
                  <h3 className="mb-2 font-bold">Enrollments</h3>
                  <ul className="space-y-1">{o.enrollments.map((/** @type {any} */ e) => <li key={e.id} className="flex justify-between"><span>{e.course_title}</span><StatusBadge status={e.status} /></li>)}</ul>
                </section>
              )}
            </div>
          )}
        </DataState>
      </Drawer>
    </>
  );
}

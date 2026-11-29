import { Link, useSearchParams } from 'react-router';
import { DashHeader, DataState, DataTable, Pager, StatusBadge } from '~/components/dash';
import { qs, useApi } from '~/features/dash/useApi';
import { formatDate, formatINR } from '~/lib/format';

/** Student order history. Pending UPI orders link back to the payment page. */
export default function StudentOrders() {
  const [params] = useSearchParams();
  const { data, meta, loading, error, reload } = useApi(`/me/orders${qs({ page: params.get('page') })}`);
  /** @type {any[]} */
  const rows = /** @type {any} */ (data) ?? [];
  return (
    <>
      <DashHeader title="Orders" subtitle="Your purchases and their payment status." />
      <DataState loading={loading} error={error} onRetry={reload} empty={!rows.length} emptyText="You haven't placed any orders yet.">
        <DataTable rows={rows} columns={[
          { key: 'item_title', label: 'Item', render: (o) => <span className="font-semibold">{o.item_title}</span> },
          { key: 'id', label: 'Order', render: (o) => `#${o.id}` },
          { key: 'created_at', label: 'Date', render: (o) => formatDate(o.created_at) },
          { key: 'total_paise', label: 'Total', render: (o) => formatINR(o.total_paise) },
          { key: 'status', label: 'Status', render: (o) => <StatusBadge status={o.status === 'pending' && o.payment_status === 'submitted' ? 'submitted' : o.status} /> },
          { key: 'action', label: '', render: (o) => (o.status === 'pending' && o.method === 'upi'
            ? <Link to={`/checkout/orders/${o.id}/upi`} className="text-sm font-semibold text-brand-700 dark:text-brand-300">{o.payment_status === 'submitted' ? 'View' : 'Pay now'}</Link>
            : o.status === 'paid' ? <Link to={`/checkout/orders/${o.id}/success`} className="text-sm font-semibold text-brand-700 dark:text-brand-300">Receipt</Link> : null) },
        ]} />
        <Pager meta={meta} />
      </DataState>
    </>
  );
}

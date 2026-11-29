import { Link, useSearchParams } from 'react-router';
import { DashHeader, DataState, DataTable, Pager, StatusBadge } from '~/components/dash';
import { qs, useApi } from '~/features/dash/useApi';
import { formatDate, formatINR } from '~/lib/format';
import { useI18n } from '~/i18n';

/** Student order history. Pending UPI orders link back to the payment page. */
export default function StudentOrders() {
  const { t, locale } = useI18n();
  const [params] = useSearchParams();
  const { data, meta, loading, error, reload } = useApi(`/me/orders${qs({ page: params.get('page') })}`);
  /** @type {any[]} */
  const rows = /** @type {any} */ (data) ?? [];
  return (
    <>
      <DashHeader title={t('dash.nav.orders')} subtitle={t('dash.orders.subtitle')} />
      <DataState loading={loading} error={error} onRetry={reload} empty={!rows.length} emptyText={t('dash.orders.empty')}>
        <DataTable rows={rows} columns={[
          { key: 'item_title', label: t('dash.orders.item'), render: (o) => <span className="font-semibold">{o.item_title}</span> },
          { key: 'id', label: t('dash.orders.order'), render: (o) => `#${o.id}` },
          { key: 'created_at', label: t('dash.orders.date'), render: (o) => formatDate(o.created_at, locale) },
          { key: 'total_paise', label: t('dash.orders.total'), render: (o) => formatINR(o.total_paise) },
          { key: 'status', label: t('dash.orders.status'), render: (o) => <StatusBadge status={o.status === 'pending' && o.payment_status === 'submitted' ? 'submitted' : o.status} /> },
          { key: 'action', label: '', render: (o) => (o.status === 'pending' && o.method === 'upi'
            ? <Link to={`/checkout/orders/${o.id}/upi`} className="text-sm font-semibold text-brand-700 dark:text-brand-300">{o.payment_status === 'submitted' ? t('dash.orders.view') : t('dash.orders.payNow')}</Link>
            : o.status === 'paid' ? <Link to={`/checkout/orders/${o.id}/success`} className="text-sm font-semibold text-brand-700 dark:text-brand-300">{t('dash.orders.receipt')}</Link> : null) },
        ]} />
        <Pager meta={meta} />
      </DataState>
    </>
  );
}

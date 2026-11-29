import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { Alert, Button, Card } from '~/components/ui';
import { DashHeader, DataState, DataTable, FieldForm, Pager, Tabs } from '~/components/dash';
import { mutate, qs, useApi } from '~/features/dash/useApi';
import { formatDate, formatINR } from '~/lib/format';
import { useLiveEvent } from '~/features/realtime/socket';

/** UPI verification queue + bank statement entries (auto-matched against submitted UTRs). */
export default function AdminPayments() {
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') ?? 'queue';
  const queue = useApi(tab === 'queue' ? `/admin/payments${qs({ status: 'submitted', method: 'upi', page: params.get('page') })}` : null);
  const bank = useApi(tab === 'bank' ? `/admin/unclaimed-payments${qs({ page: params.get('page') })}` : null);
  const [note, setNote] = useState(/** @type {Record<number, string>} */ ({}));
  const [msg, setMsg] = useState(/** @type {{ tone: 'success' | 'danger' | 'info', text: string } | null} */ (null));

  async function decide(/** @type {any} */ p, /** @type {'verify' | 'reject'} */ action) {
    setMsg(null);
    try {
      await mutate(`/admin/payments/${p.id}`, 'PATCH', { action, note: note[p.id] || undefined });
      setMsg({ tone: 'success', text: action === 'verify' ? `Order #${p.order_id} verified. ${p.user_name} now has access.` : `Payment for order #${p.order_id} rejected. ${p.user_name} was notified.` });
      void queue.reload();
    } catch (err) {
      setMsg({ tone: 'danger', text: /** @type {Error} */ (err).message });
    }
  }

  useLiveEvent(['upi.submitted', 'payment.verified'], () => { void queue.reload(); });
  /** @type {any[]} */
  const rows = /** @type {any} */ (queue.data) ?? [];
  /** @type {any[]} */
  const entries = /** @type {any} */ (bank.data) ?? [];
  return (
    <>
      <DashHeader title="Payments" subtitle="Check each UTR against the bank statement before verifying." />
      <Tabs value={tab} onChange={(t) => setParams({ tab: t })} tabs={[{ id: 'queue', label: 'UPI queue', count: queue.meta?.total }, { id: 'bank', label: 'Bank entries' }]} />
      {msg && <Alert tone={msg.tone} className="mb-4">{msg.text}</Alert>}

      {tab === 'queue' && (
        <DataState loading={queue.loading} error={queue.error} onRetry={queue.reload} empty={!rows.length} emptyText="No UPI payments waiting. 🎉">
          <ul className="space-y-3">
            {rows.map((p) => (
              <li key={p.id}>
                <Card className="p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-lg font-bold tracking-wider">{p.utr}</p>
                      <p className="text-sm">{formatINR(p.amount_paise)} · {p.item_title} · order #{p.order_id}</p>
                      <p className="text-sm text-slate-500">{p.user_name} ({p.user_email}) · submitted {formatDate(p.updated_at)}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <input aria-label={`Reason for rejecting ${p.utr}`} placeholder="Reason (if rejecting)" value={note[p.id] ?? ''} onChange={(e) => setNote((n) => ({ ...n, [p.id]: e.target.value }))}
                        className="h-8 rounded-lg border border-slate-300 bg-white px-2 text-sm dark:border-slate-700 dark:bg-slate-900" />
                      <Button size="sm" variant="secondary" onClick={() => decide(p, 'reject')}>Reject</Button>
                      <Button size="sm" onClick={() => decide(p, 'verify')}>Verify</Button>
                    </div>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
          <Pager meta={queue.meta} />
        </DataState>
      )}

      {tab === 'bank' && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <DataState loading={bank.loading} error={bank.error} onRetry={bank.reload} empty={!entries.length} emptyText="No bank entries recorded yet.">
              <DataTable rows={entries} columns={[
                { key: 'utr', label: 'UTR', render: (e) => <span className="font-mono">{e.utr}</span> },
                { key: 'amount_paise', label: 'Amount', render: (e) => formatINR(e.amount_paise) },
                { key: 'sender', label: 'Sender' },
                { key: 'matched_payment_id', label: 'Matched', render: (e) => (e.matched_payment_id ? '✓ Matched' : 'Unmatched') },
                { key: 'created_at', label: 'Added', render: (e) => formatDate(e.created_at) },
              ]} />
              <Pager meta={bank.meta} />
            </DataState>
          </div>
          <Card>
            <h2 className="mb-1 font-bold">Record a bank entry</h2>
            <p className="mb-4 text-sm text-slate-500">If a student already submitted this UTR for the same amount, their order is verified straight away.</p>
            <FieldForm key={entries.length} submitLabel="Add entry" fields={[
              { name: 'utr', label: 'UTR / reference', required: true },
              { name: 'amountPaise', label: 'Amount', type: 'money', required: true },
              { name: 'sender', label: 'Sender name' },
            ]} onSubmit={async (b) => {
              const res = await mutate('/admin/unclaimed-payments', 'POST', b);
              setMsg(res.data.matched ? { tone: 'success', text: `Matched and verified order #${res.data.matched.orderId}.` } : { tone: 'info', text: 'Entry saved. It will match when a student submits this UTR.' });
              void bank.reload();
            }} />
          </Card>
        </div>
      )}
    </>
  );
}

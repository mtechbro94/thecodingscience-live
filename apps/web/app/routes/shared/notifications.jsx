import { Link, useSearchParams } from 'react-router';
import { Button, Card } from '~/components/ui';
import { DashHeader, DataState, Pager } from '~/components/dash';
import { mutate, qs, useApi } from '~/features/dash/useApi';
import { formatDate } from '~/lib/format';
import { cn } from '~/lib/cn';

/** Human text + link for each notification type. @param {{ type: string, payload: any }} n */
export function describeNotification(n) {
  const p = n.payload ?? {};
  switch (n.type) {
    case 'payment.verified': return { text: `Payment confirmed for order #${p.orderId}. Your course is unlocked.`, to: '/dashboard' };
    case 'payment.rejected': return { text: `We couldn't confirm the payment for order #${p.orderId}${p.note ? `: ${p.note}` : ''}. Please check the UTR and resubmit.`, to: `/checkout/orders/${p.orderId}/upi` };
    case 'enrollment.activated': return { text: `You now have access to ${p.courseTitle}.`, to: `/dashboard/courses/${p.courseId}` };
    case 'course.recording': return { text: `New recording in ${p.courseTitle}: ${p.title}`, to: `/dashboard/courses/${p.courseId}` };
    case 'course.announcement': return { text: `${p.courseTitle}: ${p.title}`, to: `/dashboard/courses/${p.courseId}` };
    case 'blog.published': return { text: `Your post "${p.title}" is now live.`, to: `/blog/${p.slug}` };
    default: return { text: p.title ?? n.type.replace(/[._]/g, ' '), to: null };
  }
}

/** Notification feed (every role). */
export default function Notifications() {
  const [params] = useSearchParams();
  const { data, meta, loading, error, reload } = useApi(`/me/notifications${qs({ page: params.get('page') })}`);
  /** @type {any[]} */
  const rows = /** @type {any} */ (data) ?? [];
  const read = async (/** @type {number} */ id) => { await mutate(`/me/notifications/${id}`, 'PATCH', { read: true }); void reload(); };
  return (
    <>
      <DashHeader title="Notifications" actions={meta?.unread ? <Button variant="secondary" onClick={async () => { await mutate('/me/notifications/read-all', 'POST'); void reload(); }}>Mark all as read</Button> : null} />
      <DataState loading={loading} error={error} onRetry={reload} empty={!rows.length} emptyText="You're all caught up.">
        <Card className="p-0">
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {rows.map((n) => {
              const { text, to } = describeNotification(n);
              return (
                <li key={n.id} className={cn('flex items-start gap-3 p-4', !n.read_at && 'bg-brand-50/50 dark:bg-brand-950/30')}>
                  <span aria-hidden="true" className={cn('mt-1.5 size-2 shrink-0 rounded-full', n.read_at ? 'bg-transparent' : 'bg-brand-600')} />
                  <div className="min-w-0 flex-1">
                    {to ? <Link to={to} onClick={() => !n.read_at && read(n.id)} className="text-sm font-medium hover:underline">{text}</Link> : <p className="text-sm font-medium">{text}</p>}
                    <p className="mt-0.5 text-xs text-slate-500">{formatDate(n.created_at)}{!n.read_at && <span className="sr-only"> · unread</span>}</p>
                  </div>
                  {!n.read_at && <Button size="sm" variant="ghost" onClick={() => read(n.id)}>Mark read</Button>}
                </li>
              );
            })}
          </ul>
        </Card>
        <Pager meta={meta} />
      </DataState>
    </>
  );
}

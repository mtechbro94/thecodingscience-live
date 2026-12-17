import { Link, useSearchParams } from 'react-router';
import { Button, Card } from '~/components/ui';
import { DashHeader, DataState, Pager } from '~/components/dash';
import { mutate, qs, useApi } from '~/features/dash/useApi';
import { formatDate, formatDateTime } from '~/lib/format';
import { cn } from '~/lib/cn';
import { useI18n } from '~/i18n';

/** Human text + link for each notification type. @param {{ type: string, payload: any }} n @param {import('i18next').TFunction} t */
export function describeNotification(n, t) {
  const p = n.payload ?? {};
  switch (n.type) {
    case 'payment.verified': return { text: t('dash.notif.paymentVerified', { id: p.orderId }), to: '/dashboard' };
    case 'payment.rejected': return { text: t('dash.notif.paymentRejected', { id: p.orderId, note: p.note ? `: ${p.note}` : '' }), to: `/checkout/orders/${p.orderId}/upi` };
    case 'enrollment.activated': return { text: t('dash.notif.enrollment', { course: p.courseTitle }), to: `/dashboard/courses/${p.courseId}` };
    case 'course.recording': return { text: t('dash.notif.recording', { course: p.courseTitle, title: p.title }), to: `/dashboard/courses/${p.courseId}` };
    case 'course.announcement': return { text: `${p.courseTitle}: ${p.title}`, to: `/dashboard/courses/${p.courseId}` };
    case 'blog.published': return { text: t('dash.notif.blogPublished', { title: p.title }), to: `/blog/${p.slug}` };
    case 'certificate.issued': return { text: t('dash.notif.certificate', { course: p.courseTitle }), to: `/verify/${p.code}` };
    case 'class.reminder': return { text: t('dash.notif.classReminder', { course: p.courseTitle, title: p.title, time: formatDateTime(p.startsAt) }), to: `/dashboard/courses/${p.courseId}` };
    default: return { text: p.title ?? n.type.replace(/[._]/g, ' '), to: null };
  }
}

/** Notification feed (every role). */
export default function Notifications() {
  const { t, locale } = useI18n();
  const [params] = useSearchParams();
  const { data, meta, loading, error, reload } = useApi(`/me/notifications${qs({ page: params.get('page') })}`);
  /** @type {any[]} */
  const rows = /** @type {any} */ (data) ?? [];
  const read = async (/** @type {number} */ id) => { await mutate(`/me/notifications/${id}`, 'PATCH', { read: true }); void reload(); };
  return (
    <>
      <DashHeader title={t('dash.nav.notifications')} actions={meta?.unread ? <Button variant="secondary" onClick={async () => { await mutate('/me/notifications/read-all', 'POST'); void reload(); }}>{t('dash.notif.markAll')}</Button> : null} />
      <DataState loading={loading} error={error} onRetry={reload} empty={!rows.length} emptyText={t('dash.notif.empty')}>
        <Card className="p-0">
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {rows.map((n) => {
              const { text, to } = describeNotification(n, t);
              return (
                <li key={n.id} className={cn('flex items-start gap-3 p-4', !n.read_at && 'bg-brand-50/50 dark:bg-brand-950/30')}>
                  <span aria-hidden="true" className={cn('mt-1.5 size-2 shrink-0 rounded-full', n.read_at ? 'bg-transparent' : 'bg-brand-600 dark:bg-brand-300')} />
                  <div className="min-w-0 flex-1">
                    {to ? <Link to={to} onClick={() => !n.read_at && read(n.id)} className="text-sm font-medium hover:underline">{text}</Link> : <p className="text-sm font-medium">{text}</p>}
                    <p className="mt-0.5 text-xs text-slate-500">{formatDate(n.created_at, locale)}{!n.read_at && <span className="sr-only"> · {t('dash.notif.unread')}</span>}</p>
                  </div>
                  {!n.read_at && <Button size="sm" variant="ghost" onClick={() => read(n.id)}>{t('dash.notif.markRead')}</Button>}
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

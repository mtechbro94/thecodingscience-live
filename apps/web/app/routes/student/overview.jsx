import { Link } from 'react-router';
import { Award } from 'lucide-react';
import { Badge, Button, Card } from '~/components/ui';
import { CERTIFICATE_TEMPLATE_META } from '~/components/blocks';
import { DashHeader, DataState, Progress, StatusBadge } from '~/components/dash';
import { useApi } from '~/features/dash/useApi';
import { formatDate, formatINR } from '~/lib/format';
import { useLiveEvent } from '~/features/realtime/socket';
import { useI18n } from '~/i18n';
import { ClassList } from '~/features/dash/ClassList';

/** Student home: upcoming live classes, enrolled courses with progress, latest announcements, recent orders. */
export default function StudentOverview() {
  const { t, locale } = useI18n();
  const { data, loading, error, reload } = useApi('/me/dashboard');
  useLiveEvent(['enrollment.activated', 'course.announcement', 'payment.verified', 'class.reminder'], () => { void reload(); });
  /** @type {any} */
  const d = data;
  const coursesHref = '/courses';
  return (
    <>
      <DashHeader title={t('dash.nav.learning')} subtitle={t('dash.overview.subtitle')} actions={<Button to={coursesHref} variant="secondary">{t('dash.overview.browse')}</Button>} />
      <DataState loading={loading} error={error} onRetry={reload} empty={!d}>
        {d && (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
            {d.sessions?.length > 0 && (
              <section aria-labelledby="upcoming-classes">
                <h2 id="upcoming-classes" className="mb-3 text-lg font-bold">{t('classes.upcoming')}</h2>
                <Card className="p-0"><ClassList sessions={d.sessions} showCourse /></Card>
              </section>
            )}
            <section aria-labelledby="my-courses">
              <h2 id="my-courses" className="mb-3 text-lg font-bold">{t('dash.overview.courses')}</h2>
              {d.courses.length === 0 ? (
                <Card className="text-center">
                  <p className="text-slate-600 dark:text-slate-400">{t('dash.overview.none')}</p>
                  <Button to={coursesHref} className="mt-4">{t('dash.overview.find')}</Button>
                </Card>
              ) : (
                <ul className="grid gap-4 sm:grid-cols-2">
                  {d.courses.map((/** @type {any} */ c) => (
                    <li key={c.id}>
                      <Link to={`/dashboard/courses/${c.id}`} className="block h-full rounded-card bg-white p-5 shadow-sm ring-1 ring-slate-200 transition hover:ring-brand-400 dark:bg-slate-900 dark:ring-slate-800">
                        <h3 className="font-bold">{c.title}</h3>
                        <p className="mt-1 text-sm text-slate-500">{t('dash.overview.recordings', { count: c.recordings })} · {t('dash.overview.enrolled', { date: formatDate(c.enrolled_at, locale) })}</p>
                        <div className="mt-4"><Progress value={c.progress_pct} label={t('dash.overview.progressOf', { title: c.title })} /></div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
            </div>
            <aside className="space-y-6">
              <section aria-labelledby="announcements">
                <h2 id="announcements" className="mb-3 text-lg font-bold">{t('dash.overview.announcements')}</h2>
                <Card className="p-0">
                  {d.announcements.length === 0 ? <p className="p-5 text-sm text-slate-500">{t('dash.overview.noAnnouncements')}</p> : (
                    <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                      {d.announcements.map((/** @type {any} */ a) => (
                        <li key={a.id} className="p-4">
                          <p className="text-xs font-semibold text-brand-700 dark:text-brand-300">{a.course_title}</p>
                          <p className="font-semibold">{a.title}</p>
                          <p className="mt-1 line-clamp-3 text-sm text-slate-600 dark:text-slate-400">{a.body}</p>
                          <p className="mt-1 text-xs text-slate-500">{formatDate(a.created_at, locale)}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                </Card>
              </section>
              <section aria-labelledby="recent-orders">
                <div className="mb-3 flex items-center justify-between">
                  <h2 id="recent-orders" className="text-lg font-bold">{t('dash.overview.recentOrders')}</h2>
                  <Link to="/dashboard/orders" className="text-sm font-semibold text-brand-700 dark:text-brand-300">{t('dash.overview.allOrders')}</Link>
                </div>
                <Card className="p-0">
                  {d.orders.length === 0 ? <p className="p-5 text-sm text-slate-500">{t('dash.overview.noOrders')}</p> : (
                    <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                      {d.orders.map((/** @type {any} */ o) => (
                        <li key={o.id} className="flex items-center justify-between gap-3 p-4 text-sm">
                          <span className="min-w-0"><span className="block truncate font-semibold">{o.item_title}</span><span className="text-slate-500">{formatINR(o.total_paise)}</span></span>
                          <StatusBadge status={o.status} />
                        </li>
                      ))}
                    </ul>
                  )}
                </Card>
              </section>
              {d.certificates?.length > 0 && (
                <section aria-labelledby="my-certificates">
                  <h2 id="my-certificates" className="mb-3 flex items-center gap-2 text-lg font-bold">
                    <Award aria-hidden="true" className="size-5 text-brand-600 dark:text-brand-300" />
                    Certificates
                  </h2>
                  <Card className="p-0">
                    <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                      {d.certificates.map((/** @type {any} */ cert) => (
                        <li key={cert.code} className="p-4 text-sm">
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-semibold">{cert.title}</p>
                            <Badge>{CERTIFICATE_TEMPLATE_META[/** @type {keyof typeof CERTIFICATE_TEMPLATE_META} */ (cert.kind)]?.label ?? cert.kind}</Badge>
                          </div>
                          <div className="mt-2 flex items-center justify-between gap-2 text-xs text-slate-500">
                            <span className="font-mono">{cert.code}</span>
                            <Link to={`/verify/${cert.code}`} className="font-semibold text-brand-700 hover:underline dark:text-brand-300">View / Print PDF →</Link>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </Card>
                </section>
              )}
            </aside>
          </div>
        )}
      </DataState>
    </>
  );
}

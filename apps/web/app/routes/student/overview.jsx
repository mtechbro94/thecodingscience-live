import { Link } from 'react-router';
import { Button, Card } from '~/components/ui';
import { DashHeader, DataState, Progress, StatusBadge } from '~/components/dash';
import { useApi } from '~/features/dash/useApi';
import { formatDate, formatINR } from '~/lib/format';
import { useLiveEvent } from '~/features/realtime/socket';

/** Student home: enrolled courses with progress, latest announcements, recent orders. */
export default function StudentOverview() {
  const { data, loading, error, reload } = useApi('/me/dashboard');
  useLiveEvent(['enrollment.activated', 'course.announcement', 'payment.verified'], () => { void reload(); });
  /** @type {any} */
  const d = data;
  return (
    <>
      <DashHeader title="My learning" subtitle="Pick up where you left off." actions={<Button to="/courses" variant="secondary">Browse courses</Button>} />
      <DataState loading={loading} error={error} onRetry={reload} empty={!d}>
        {d && (
          <div className="grid gap-6 lg:grid-cols-3">
            <section className="lg:col-span-2" aria-labelledby="my-courses">
              <h2 id="my-courses" className="mb-3 text-lg font-bold">Courses</h2>
              {d.courses.length === 0 ? (
                <Card className="text-center">
                  <p className="text-slate-600 dark:text-slate-400">You're not enrolled in any course yet.</p>
                  <Button to="/courses" className="mt-4">Find a course</Button>
                </Card>
              ) : (
                <ul className="grid gap-4 sm:grid-cols-2">
                  {d.courses.map((/** @type {any} */ c) => (
                    <li key={c.id}>
                      <Link to={`/dashboard/courses/${c.id}`} className="block h-full rounded-card bg-white p-5 shadow-sm ring-1 ring-slate-200 transition hover:ring-brand-400 dark:bg-slate-900 dark:ring-slate-800">
                        <h3 className="font-bold">{c.title}</h3>
                        <p className="mt-1 text-sm text-slate-500">{c.recordings} recordings · enrolled {formatDate(c.enrolled_at)}</p>
                        <div className="mt-4"><Progress value={c.progress_pct} label={`${c.title} progress`} /></div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
            <aside className="space-y-6">
              <section aria-labelledby="announcements">
                <h2 id="announcements" className="mb-3 text-lg font-bold">Announcements</h2>
                <Card className="p-0">
                  {d.announcements.length === 0 ? <p className="p-5 text-sm text-slate-500">No announcements yet.</p> : (
                    <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                      {d.announcements.map((/** @type {any} */ a) => (
                        <li key={a.id} className="p-4">
                          <p className="text-xs font-semibold text-brand-700 dark:text-brand-300">{a.course_title}</p>
                          <p className="font-semibold">{a.title}</p>
                          <p className="mt-1 line-clamp-3 text-sm text-slate-600 dark:text-slate-400">{a.body}</p>
                          <p className="mt-1 text-xs text-slate-500">{formatDate(a.created_at)}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                </Card>
              </section>
              <section aria-labelledby="recent-orders">
                <div className="mb-3 flex items-center justify-between">
                  <h2 id="recent-orders" className="text-lg font-bold">Recent orders</h2>
                  <Link to="/dashboard/orders" className="text-sm font-semibold text-brand-700 dark:text-brand-300">All orders</Link>
                </div>
                <Card className="p-0">
                  {d.orders.length === 0 ? <p className="p-5 text-sm text-slate-500">No orders yet.</p> : (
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
            </aside>
          </div>
        )}
      </DataState>
    </>
  );
}

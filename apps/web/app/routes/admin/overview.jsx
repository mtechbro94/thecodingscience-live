import { Link } from 'react-router';
import { Card } from '~/components/ui';
import { DashHeader, DataState, Stat } from '~/components/dash';
import { useApi } from '~/features/dash/useApi';
import { formatDate, formatINR } from '~/lib/format';
import { useLiveEvent } from '~/features/realtime/socket';

/** Admin home: KPIs, 30-day revenue, work queues, top courses. */
export default function AdminOverview() {
  const { data, loading, error, reload } = useApi('/admin/stats');
  useLiveEvent(['upi.submitted', 'payment.verified', 'message.new', 'lead.new', 'lead.updated', 'application.new', 'review.pending', 'blog.review'], () => { void reload(); });
  /** @type {any} */
  const d = data;
  return (
    <>
      <DashHeader title="Overview" subtitle="Last 30 days unless noted." />
      <DataState loading={loading} error={error} onRetry={reload} empty={!d}>
        {d && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <Stat label="Revenue (30 days)" value={formatINR(d.kpis.revenue_30d)} hint={`${formatINR(d.kpis.revenue_total)} all time`} />
              <Stat label="Orders paid" value={d.funnel.ordersPaid} hint={`${d.funnel.ordersCreated} started · ${d.funnel.conversion}% converted`} />
              <Stat label="Students" value={d.kpis.students} hint={`${d.kpis.new_students_30d} new`} />
              <Stat label="Active enrollments" value={d.kpis.active_enrollments} hint={`${d.kpis.published_courses} published courses`} />
            </div>

            <section aria-labelledby="queues">
              <h2 id="queues" className="mb-3 text-lg font-bold">Needs attention</h2>
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
                {[
                  ['UPI payments to verify', d.kpis.pending_upi, '/admin/payments'],
                  ['Reviews to moderate', d.kpis.pending_reviews, '/admin/inbox?tab=reviews'],
                  ['Posts in review', d.kpis.blogs_in_review, '/admin/blog?status=review'],
                  ['New demo leads', d.kpis.new_leads, '/admin/leads?stage=new'],
                  ['Follow-ups due today', d.kpis.follow_ups_due, '/admin/leads?due=1'],
                  ['New messages', d.kpis.new_messages, '/admin/inbox'],
                  ['New applications', d.kpis.new_applications, '/admin/inbox?tab=applications'],
                ].map(([label, n, to]) => (
                  <Link key={label} to={to} className="rounded-card bg-white p-5 shadow-sm ring-1 ring-slate-200 hover:ring-brand-400 dark:bg-slate-900 dark:ring-slate-800">
                    <p className={`text-2xl font-extrabold tabular-nums ${n ? 'text-amber-600' : ''}`}>{n}</p>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{label}</p>
                  </Link>
                ))}
              </div>
            </section>

            <div className="grid gap-6 lg:grid-cols-3">
              <Card className="lg:col-span-2">
                <h2 className="font-bold">Revenue, last 30 days</h2>
                <RevenueChart days={d.revenueByDay} />
              </Card>
              <Card>
                <h2 className="mb-3 font-bold">Top courses</h2>
                <ol className="space-y-2 text-sm">
                  {d.topCourses.map((/** @type {any} */ c) => (
                    <li key={c.id} className="flex justify-between gap-3"><Link to={`/admin/courses/${c.id}`} className="truncate hover:underline">{c.title}</Link><span className="tabular-nums text-slate-500">{c.students}</span></li>
                  ))}
                </ol>
              </Card>
            </div>
          </div>
        )}
      </DataState>
    </>
  );
}

/** Simple bar chart with an accessible table fallback. @param {{ days: { day: string, revenue: number, orders: number }[] }} props */
function RevenueChart({ days }) {
  const max = Math.max(1, ...days.map((d) => d.revenue));
  const total = days.reduce((s, d) => s + d.revenue, 0);
  return (
    <figure className="mt-4">
      <div className="flex h-40 items-end gap-[3px]" aria-hidden="true">
        {days.map((d) => (
          <div key={d.day} className="group relative flex-1">
            <div className="rounded-t bg-brand-500 transition group-hover:bg-brand-700" style={{ height: `${Math.max(d.revenue ? 4 : 1, (d.revenue / max) * 160)}px`, opacity: d.revenue ? 1 : 0.25 }} />
            <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded bg-slate-900 px-2 py-1 text-xs text-white group-hover:block">
              {formatDate(d.day)}: {formatINR(d.revenue)}
            </span>
          </div>
        ))}
      </div>
      <figcaption className="mt-2 flex justify-between text-xs text-slate-500">
        <span>{formatDate(days[0]?.day)}</span><span>{formatINR(total)} total</span><span>{formatDate(days.at(-1)?.day)}</span>
      </figcaption>
      <table className="sr-only">
        <caption>Daily revenue</caption>
        <thead><tr><th>Day</th><th>Revenue</th><th>Orders</th></tr></thead>
        <tbody>{days.map((d) => <tr key={d.day}><td>{formatDate(d.day)}</td><td>{formatINR(d.revenue)}</td><td>{d.orders}</td></tr>)}</tbody>
      </table>
    </figure>
  );
}

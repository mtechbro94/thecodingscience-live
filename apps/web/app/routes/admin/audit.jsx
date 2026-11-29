import { useSearchParams } from 'react-router';
import { DashHeader, DataState, DataTable, ListToolbar, Pager } from '~/components/dash';
import { qs, useApi } from '~/features/dash/useApi';

const ENTITIES = ['users', 'orders', 'payments', 'enrollments', 'courses', 'career_tracks', 'combo_programs', 'blogs', 'coupons', 'internships', 'trainer_positions', 'success_stories', 'course_reviews', 'contact_messages', 'content_blocks', 'settings', 'unclaimed_payments'];
const time = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

/** Every admin change and sign-in, newest first. */
export default function AdminAudit() {
  const [params] = useSearchParams();
  const { data, meta, loading, error, reload } = useApi(`/admin/audit-log${qs(Object.fromEntries(['q', 'entity', 'page'].map((k) => [k, params.get(k)])))}`);
  /** @type {any[]} */
  const rows = /** @type {any} */ (data) ?? [];
  return (
    <>
      <DashHeader title="Audit log" />
      <ListToolbar placeholder="Action, e.g. payments.reject" filters={[{ name: 'entity', label: 'Entity', options: ENTITIES }]} />
      <DataState loading={loading} error={error} onRetry={reload} empty={!rows.length} emptyText="No entries.">
        <DataTable rows={rows} columns={[
          { key: 'at', label: 'When', render: (r) => time.format(new Date(r.at)) },
          { key: 'actor_name', label: 'Who', render: (r) => r.actor_name ?? 'System' },
          { key: 'action', label: 'Action', render: (r) => <code className="text-xs">{r.action}</code> },
          { key: 'entity', label: 'Record', render: (r) => `${r.entity}${r.entity_id ? ` #${r.entity_id}` : ''}` },
          { key: 'diff', label: 'Details', className: 'max-w-xs', render: (r) => (r.diff ? <code className="line-clamp-2 break-all text-xs text-slate-500">{JSON.stringify(r.diff)}</code> : '') },
        ]} />
        <Pager meta={meta} />
      </DataState>
    </>
  );
}

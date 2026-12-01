import { useNavigate, useSearchParams } from 'react-router';
import { Button } from '~/components/ui';
import { DashHeader, DataState, DataTable, Pager, StatusBadge } from '~/components/dash';
import { qs, useApi } from '~/features/dash/useApi';
import { formatDate } from '~/lib/format';

/** Trainer's own posts: drafts, in review, published. */
export default function TrainerBlogs() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { data, meta, loading, error, reload } = useApi(`/trainer/blogs${qs({ page: params.get('page') })}`);
  /** @type {any[]} */
  const rows = /** @type {any} */ (data) ?? [];
  return (
    <>
      <DashHeader title="My posts" subtitle="Write a draft, then send it for review. An admin publishes it." actions={<Button to="/trainer/blog/new">New post</Button>} />
      <DataState loading={loading} error={error} onRetry={reload} empty={!rows.length} emptyText="No posts yet.">
        <DataTable rows={rows} onRowClick={(b) => navigate(`/trainer/blog/${b.id}`)} columns={[
          { key: 'title', label: 'Title' },
          { key: 'status', label: 'Status', render: (b) => <StatusBadge status={b.status} /> },
          { key: 'updated_at', label: 'Updated', render: (b) => formatDate(b.updated_at) },
        ]} />
        <Pager meta={meta} />
      </DataState>
    </>
  );
}

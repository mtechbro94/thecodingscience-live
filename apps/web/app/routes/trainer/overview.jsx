import { Link } from 'react-router';
import { Alert, Button } from '~/components/ui';
import { DashHeader, DataState, DataTable, Stat, StatusBadge } from '~/components/dash';
import { useApi } from '~/features/dash/useApi';
import { useNavigate } from 'react-router';

/** Trainer home: their courses with student counts, and blog totals. */
export default function TrainerOverview() {
  const { data, loading, error, reload } = useApi('/trainer/dashboard');
  const navigate = useNavigate();
  /** @type {any} */
  const d = data;
  return (
    <>
      <DashHeader title="Dashboard" actions={<Button to="/trainer/blog/new" variant="secondary">Write a post</Button>} />
      <DataState loading={loading} error={error} onRetry={reload} empty={!d}>
        {d && (
          <>
            {d.profile && !d.profile.is_approved && <Alert tone="info" className="mb-4">Your trainer profile is waiting for admin approval.</Alert>}
            <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
              <Stat label="Courses" value={d.totals.courses} />
              <Stat label="Students" value={d.totals.students} />
              <Stat label="Posts published" value={d.totals.blogs.published ?? 0} />
              <Stat label="Posts in review" value={d.totals.blogs.review ?? 0} />
            </div>
            <h2 className="mb-3 text-lg font-bold">My courses</h2>
            {d.courses.length === 0 ? (
              <p className="rounded-card border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700">
                No courses are assigned to you yet. An admin assigns trainers to courses.
              </p>
            ) : (
              <DataTable rows={d.courses} onRowClick={(c) => navigate(`/trainer/courses/${c.id}`)} columns={[
                { key: 'title', label: 'Course' },
                { key: 'status', label: 'Status', render: (c) => <StatusBadge status={c.status} /> },
                { key: 'students', label: 'Students', render: (c) => `${c.students} students` },
                { key: 'recordings', label: 'Recordings', render: (c) => `${c.recordings} recordings` },
                { key: 'rating', label: 'Rating', render: (c) => (c.rating ? `★ ${c.rating}` : 'No ratings') },
              ]} />
            )}
            <p className="mt-4 text-sm"><Link to="/trainer/blog" className="font-semibold text-brand-700 dark:text-brand-300">Manage my posts →</Link></p>
          </>
        )}
      </DataState>
    </>
  );
}

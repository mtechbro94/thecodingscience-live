import { Link, useParams } from 'react-router';
import { DashHeader, DataState, StatusBadge } from '~/components/dash';
import { useApi } from '~/features/dash/useApi';
import { CourseWorkspace } from '~/features/dash/CourseWorkspace';

/** Trainer view of one of their courses: content editor + roster. */
export default function TrainerCourse() {
  const { id } = useParams();
  const { data, loading, error, reload } = useApi(`/trainer/courses/${id}`);
  /** @type {any} */
  const c = data;
  return (
    <DataState loading={loading} error={error} onRetry={reload} empty={!c}>
      {c && (
        <>
          <nav aria-label="Breadcrumb" className="mb-2 text-sm"><Link to="/trainer" className="text-brand-700 dark:text-brand-300">Dashboard</Link></nav>
          <DashHeader title={c.title} subtitle={`${c.roster.length} ${c.roster.length === 1 ? 'student' : 'students'}`} actions={<StatusBadge status={c.status} />} />
          <CourseWorkspace base={`/trainer/courses/${id}`} course={c} roster={c.roster} onChange={reload} />
        </>
      )}
    </DataState>
  );
}

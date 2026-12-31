import { Link, useParams } from 'react-router';
import { COURSE_LEVELS, PUBLISH_STATUSES } from '@tcs/shared';
import { Card } from '~/components/ui';
import { DashHeader, DataState, FieldForm, StatusBadge } from '~/components/dash';
import { mutate, useApi } from '~/features/dash/useApi';
import { CourseWorkspace } from '~/features/dash/CourseWorkspace';
import { ModulesEditor } from '~/features/admin/editors';
import { levelLabel } from '~/lib/format';

/** Full course editor: details, curriculum, recordings, resources, announcements. */
export default function AdminCourse() {
  const { id } = useParams();
  const { data, loading, error, reload } = useApi(`/admin/courses/${id}`);
  const trainers = useApi('/admin/users?role=trainer&limit=100&sort=name');
  /** @type {any} */
  const c = data;
  /** @type {[number, string][]} */
  const trainerOptions = (/** @type {any[]} */ (trainers.data) ?? []).map((t) => [t.id, t.name]);
  return (
    <DataState loading={loading} error={error} onRetry={reload} empty={!c}>
      {c && (
        <>
          <nav aria-label="Breadcrumb" className="mb-2 text-sm"><Link to="/admin/courses" className="text-brand-700 dark:text-brand-300">Courses</Link></nav>
          <DashHeader title={c.title} subtitle={`${c.students} active students`} actions={(
            <>
              <StatusBadge status={c.status} />
              {c.status === 'published' && <Link to={`/courses/${c.slug}`} className="text-sm font-semibold text-brand-700 dark:text-brand-300">View on site</Link>}
            </>
          )} />
          <Card className="mb-6">
            <h2 className="mb-4 font-bold">Quick Pricing &amp; Visibility</h2>
            <FieldForm
              key={`pricing-${c.id}-${c.updated_at}`}
              row={c}
              submitLabel="Save pricing"
              onSubmit={async (b) => { await mutate(`/admin/courses/${id}`, 'PATCH', b); await reload(); }}
              fields={[
                { name: 'pricePaise', label: 'Course Fee', type: 'money', required: true },
                { name: 'originalPricePaise', label: 'Original Price (struck through; leave empty to hide)', type: 'money', nullable: true },
                { name: 'status', label: 'Status', type: 'select', options: [...PUBLISH_STATUSES], required: true },
                { name: 'featured', label: 'Feature on the home page', type: 'checkbox' },
              ]}
            />
          </Card>
          <div className="grid gap-6 xl:grid-cols-2">
            <Card>
              <h2 className="mb-4 font-bold">Details</h2>
              <FieldForm key={`details-${c.id}-${c.updated_at}-${trainerOptions.length}`} row={c} onSubmit={async (b) => { await mutate(`/admin/courses/${id}`, 'PATCH', b); await reload(); }} fields={[
                { name: 'title', label: 'Title', required: true },
                { name: 'slug', label: 'URL slug' },
                { name: 'summary', label: 'Summary', type: 'textarea' },
                { name: 'descriptionMd', label: 'Description (Markdown)', type: 'markdown', from: 'description_md' },
                { name: 'coverMediaId', label: 'Cover image', type: 'media', purpose: 'cover', urlFrom: 'cover_url', nullable: true },
                { name: 'duration', label: 'Duration', placeholder: '12 weeks' },
                { name: 'level', label: 'Level', type: 'select', options: COURSE_LEVELS.map((l) => [l, levelLabel(l)]), required: true },
                { name: 'pricePaise', label: 'Price', type: 'money', required: true },
                { name: 'originalPricePaise', label: 'Original price (shown struck through; leave empty to hide)', type: 'money', nullable: true },
                { name: 'trainerId', label: 'Trainer', type: 'select', options: trainerOptions, nullable: true },
                { name: 'status', label: 'Status', type: 'select', options: [...PUBLISH_STATUSES], required: true },
                { name: 'featured', label: 'Feature on the home page', type: 'checkbox' },
                { name: 'outcomes', label: "What you'll learn (one per line)", type: 'list' },
                { name: 'audience', label: 'Who this course is for (one per line)', type: 'list' },
                { name: 'prerequisites', label: 'Prerequisites (one per line)', type: 'list' },
                { name: 'tools', label: 'Tools and technologies (one per line)', type: 'list' },
                { name: 'projects', label: 'Projects students build (one per line)', type: 'list' },
                { name: 'mode', label: 'Class mode', type: 'select', options: [['online', 'Live online'], ['offline', 'In person'], ['hybrid', 'Online + in person']], required: true },
                { name: 'schedule', label: 'Schedule', placeholder: 'Mon–Fri, 7–9 PM IST' },
                { name: 'nextBatchAt', label: 'Next batch starts', type: 'datetime', nullable: true },
                { name: 'seatsLeft', label: 'Seats left (leave empty to hide)', type: 'number', nullable: true },
                { name: 'certificate', label: 'Certificate on completion', type: 'checkbox' },
                { name: 'previewUrl', label: 'Preview video (YouTube, Vimeo or Google Drive link)', placeholder: 'https://youtu.be/…', nullable: true },
                { name: 'brochureUrl', label: 'Syllabus / Brochure PDF link (optional)', placeholder: 'https://…', nullable: true },
                { name: 'faqMd', label: 'FAQ (question on the first line, answer below it, blank line between questions)', type: 'textarea' },
              ]} />
            </Card>
            <ModulesEditor key={`m-${c.id}`} courseId={c.id} modules={c.modules} onSaved={reload} />
          </div>
          <h2 className="mb-3 mt-8 text-lg font-bold">Content, batches and students</h2>
          <CourseWorkspace base={`/admin/courses/${id}`} course={c} onChange={reload} />
        </>
      )}
    </DataState>
  );
}

import { Form, Link, useLoaderData, useSearchParams } from 'react-router';
import { COURSE_LEVELS } from '@tcs/shared';
import { CourseCard, PageHeader, Pagination } from '~/components/blocks';
import { cn } from '~/lib/cn';
import { levelLabel } from '~/lib/format';
import { load } from '~/lib/loaders';
import { seo } from '~/lib/seo';

export const meta = () => seo({ title: 'Courses', path: '/courses', description: 'Live, mentor-led courses in development, Python, data science, AI and more.' });

/** @param {{ request: Request }} args */
export async function loader({ request }) {
  const url = new URL(request.url);
  const p = new URLSearchParams();
  for (const k of ['q', 'level', 'page', 'sort']) if (url.searchParams.get(k)) p.set(k, /** @type {string} */ (url.searchParams.get(k)));
  p.set('limit', '12');
  return load(`/courses?${p}`);
}

export default function Courses() {
  const { data, meta } = useLoaderData();
  const [params] = useSearchParams();
  const level = params.get('level') ?? '';
  const tab = (/** @type {string} */ l) => {
    const p = new URLSearchParams(params);
    p.delete('page');
    if (l) p.set('level', l); else p.delete('level');
    return `?${p}`;
  };

  return (
    <>
      <PageHeader title="Courses" intro="Live classes with industry trainers, recordings for every session, and projects you can show.">
        <Form method="get" role="search" className="mt-6 flex max-w-xl gap-2">
          {level && <input type="hidden" name="level" value={level} />}
          <label htmlFor="course-q" className="sr-only">Search courses</label>
          <input id="course-q" name="q" defaultValue={params.get('q') ?? ''} placeholder="Search courses"
            className="h-11 flex-1 rounded-xl border border-slate-300 bg-white px-4 text-sm dark:border-slate-700 dark:bg-slate-950" />
          <button className="h-11 rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700">Search</button>
        </Form>
      </PageHeader>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <nav aria-label="Filter by level" className="mb-8 flex flex-wrap gap-2">
          {['', ...COURSE_LEVELS.filter((l) => l !== 'all')].map((l) => (
            <Link key={l || 'any'} to={tab(l)} preventScrollReset aria-current={level === l ? 'page' : undefined}
              className={cn('rounded-full px-4 py-1.5 text-sm font-semibold ring-1',
                level === l ? 'bg-brand-600 text-white ring-brand-600' : 'bg-white text-slate-700 ring-slate-200 hover:ring-brand-300 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700')}>
              {l ? levelLabel(l) : 'All'}
            </Link>
          ))}
        </nav>
        {data.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{data.map((c) => <CourseCard key={c.id} course={c} />)}</div>
        ) : (
          <p className="py-16 text-center text-slate-600 dark:text-slate-400">No courses match that search yet.</p>
        )}
        <Pagination meta={meta} />
      </div>
    </>
  );
}

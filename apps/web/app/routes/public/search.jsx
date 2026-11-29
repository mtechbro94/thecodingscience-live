import { Form, Link, useLoaderData } from 'react-router';
import { Badge } from '~/components/ui';
import { PageHeader } from '~/components/blocks';
import { loadOr } from '~/lib/loaders';
import { seo } from '~/lib/seo';

export const meta = () => [...seo({ title: 'Search', path: '/search' }), { name: 'robots', content: 'noindex' }];

const HREF = { course: '/courses/', track: '/career-tracks/', blog: '/blog/' };
const LABEL = { course: 'Course', track: 'Career track', blog: 'Blog' };

/** @param {{ request: Request }} args */
export async function loader({ request }) {
  const q = (new URL(request.url).searchParams.get('q') ?? '').trim();
  if (q.length < 2) return { q, results: [] };
  return { q, results: (await loadOr(`/search?q=${encodeURIComponent(q)}`, { data: [] })).data };
}

export default function Search() {
  const { q, results } = useLoaderData();
  return (
    <>
      <PageHeader title="Search">
        <Form method="get" role="search" className="mt-6 flex max-w-xl gap-2">
          <label htmlFor="q" className="sr-only">Search</label>
          <input id="q" name="q" defaultValue={q} autoFocus placeholder="Courses, career tracks, articles…"
            className="h-11 flex-1 rounded-xl border border-slate-300 bg-white px-4 text-sm dark:border-slate-700 dark:bg-slate-950" />
          <button className="h-11 rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white">Search</button>
        </Form>
      </PageHeader>
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        {q.length >= 2 && <p className="mb-6 text-sm text-slate-500">{results.length} result{results.length === 1 ? '' : 's'} for “{q}”</p>}
        <ul className="space-y-4">
          {results.map((/** @type {any} */ r) => (
            <li key={`${r.type}-${r.slug}`}>
              <Link to={HREF[r.type] + r.slug} className="block rounded-card bg-white p-5 ring-1 ring-slate-200 hover:ring-brand-300 dark:bg-slate-900 dark:ring-slate-800">
                <Badge tone="neutral">{LABEL[r.type]}</Badge>
                <p className="mt-2 font-bold">{r.title}</p>
                {r.snippet && <p className="mt-1 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">{r.snippet}</p>}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

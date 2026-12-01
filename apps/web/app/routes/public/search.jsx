import { Form, Link, useLoaderData } from 'react-router';
import { Badge } from '~/components/ui';
import { PageHeader } from '~/components/blocks';
import { loadOr } from '~/lib/loaders';
import { pageSeo } from '~/lib/seo';
import { useI18n } from '~/i18n';

/** @param {any} args */
export const meta = (args) => [...pageSeo(args, 'search.title'), { name: 'robots', content: 'noindex' }];

const HREF = { course: '/courses/', track: '/career-tracks/', blog: '/blog/' };

/** @param {{ request: Request }} args */
export async function loader({ request }) {
  const q = (new URL(request.url).searchParams.get('q') ?? '').trim();
  if (q.length < 2) return { q, results: [] };
  return { q, results: (await loadOr(`/search?q=${encodeURIComponent(q)}`, { data: [] })).data };
}

export default function Search() {
  const { q, results } = useLoaderData();
  const { t, lp } = useI18n();
  return (
    <>
      <PageHeader photo="code-laptop" title={t('search.title')}>
        <Form method="get" role="search" className="mt-6 flex max-w-xl gap-2">
          <label htmlFor="q" className="sr-only">{t('search.title')}</label>
          <input id="q" name="q" defaultValue={q} autoFocus placeholder={t('search.placeholder')}
            className="h-11 flex-1 rounded-xl border border-slate-300 bg-white px-4 text-sm dark:border-slate-700 dark:bg-slate-950" />
          <button className="h-11 rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white">{t('common.search')}</button>
        </Form>
      </PageHeader>
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        {q.length >= 2 && <p className="mb-6 text-sm text-slate-500">{t('search.results', { count: results.length, q })}</p>}
        <ul className="space-y-4">
          {results.map((/** @type {any} */ r) => (
            <li key={`${r.type}-${r.slug}`}>
              <Link to={lp(HREF[r.type] + r.slug)} className="block rounded-card bg-white p-5 ring-1 ring-slate-200 hover:ring-brand-300 dark:bg-slate-900 dark:ring-slate-800">
                <Badge tone="neutral">{t(`search.type.${r.type}`)}</Badge>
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

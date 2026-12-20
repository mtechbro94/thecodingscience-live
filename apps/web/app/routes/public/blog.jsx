import { Link, useLoaderData } from 'react-router';
import { Cover, PageHeader, Pagination } from '~/components/blocks';
import { formatDate } from '~/lib/format';
import { load } from '~/lib/loaders';
import { pageSeo } from '~/lib/seo';
import { useI18n } from '~/i18n';

/** @param {any} args */
export const meta = (args) => pageSeo(args, 'blog.title', 'meta.blog');

/** @param {{ request: Request }} args */
export async function loader({ request }) {
  const page = new URL(request.url).searchParams.get('page') ?? '1';
  return load(`/blogs?limit=9&page=${encodeURIComponent(page)}`);
}

export default function Blog() {
  const { data, meta } = useLoaderData();
  const { t, lp } = useI18n();
  return (
    <>
      <PageHeader photo="code-laptop" title={t('blog.title')} intro={t('blog.intro')} />
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        {data.length ? (
          <div className="stagger grid gap-6 sm:grid-cols-2">
            {data.map((/** @type {any} */ b) => (
              <Link key={b.id} to={lp(`/blog/${b.slug}`)} className="glass lift group flex flex-col overflow-hidden rounded-card p-2">
                <div className="overflow-hidden rounded-[16px]"><Cover src={b.cover_url} title={b.title} className="transition duration-700 group-hover:scale-[1.05]" /></div>
                <div className="flex flex-1 flex-col px-3 pb-3 pt-4">
                  <p className="text-xs text-slate-500">{formatDate(b.published_at)}{b.author ? ` · ${b.author}` : ''}</p>
                  <h2 className="mt-2 text-xl font-medium transition-colors group-hover:text-brand-700 dark:group-hover:text-brand-300">{b.title}</h2>
                  {b.excerpt && <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{b.excerpt}</p>}
                  <span className="mt-auto inline-flex items-center gap-1 pt-4 text-xs font-semibold text-brand-700 dark:text-brand-300">
                    Read article <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">&rarr;</span>
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : <p className="py-16 text-center text-slate-600 dark:text-slate-400">{t('blog.empty')}</p>}
        <Pagination meta={meta} />
      </div>
    </>
  );
}

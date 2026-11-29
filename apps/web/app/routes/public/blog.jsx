import { Link, useLoaderData } from 'react-router';
import { Cover, PageHeader, Pagination } from '~/components/blocks';
import { formatDate } from '~/lib/format';
import { load } from '~/lib/loaders';
import { seo } from '~/lib/seo';

export const meta = () => seo({ title: 'Blog', path: '/blog', description: 'Guides, career advice and news from The Coding Science.' });

/** @param {{ request: Request }} args */
export async function loader({ request }) {
  const page = new URL(request.url).searchParams.get('page') ?? '1';
  return load(`/blogs?limit=9&page=${encodeURIComponent(page)}`);
}

export default function Blog() {
  const { data, meta } = useLoaderData();
  return (
    <>
      <PageHeader title="Blog" intro="Guides, career advice and news." />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        {data.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.map((/** @type {any} */ b) => (
              <Link key={b.id} to={`/blog/${b.slug}`} className="group overflow-hidden rounded-card bg-white shadow-sm ring-1 ring-slate-200 transition hover:shadow-lg dark:bg-slate-900 dark:ring-slate-800">
                <Cover src={b.cover_url} title={b.title} />
                <div className="p-5">
                  <p className="text-xs text-slate-500">{formatDate(b.published_at)}{b.author ? ` · ${b.author}` : ''}</p>
                  <h2 className="mt-2 text-lg font-bold group-hover:text-brand-600">{b.title}</h2>
                  {b.excerpt && <p className="mt-1 line-clamp-3 text-sm text-slate-600 dark:text-slate-400">{b.excerpt}</p>}
                </div>
              </Link>
            ))}
          </div>
        ) : <p className="py-16 text-center text-slate-600 dark:text-slate-400">No posts yet.</p>}
        <Pagination meta={meta} />
      </div>
    </>
  );
}

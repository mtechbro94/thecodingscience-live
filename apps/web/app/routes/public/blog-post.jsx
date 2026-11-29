import { Link, useLoaderData } from 'react-router';
import { Prose } from '~/components/blocks';
import { formatDate } from '~/lib/format';
import { load } from '~/lib/loaders';
import { seo } from '~/lib/seo';
import { localeFromPath, useI18n, withLocale } from '~/i18n';

/** @param {{ params: { slug: string }, request: Request }} args */
export async function loader({ params, request }) {
  return (await load(withLocale(`/blogs/${encodeURIComponent(params.slug)}`, request))).data;
}

/** @param {{ data: any, location: { pathname: string } }} args */
export const meta = ({ data, location }) => (data ? [
  ...seo({ title: data.title, description: data.excerpt, image: data.cover_url, locale: localeFromPath(location.pathname) }),
  { 'script:ld+json': { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: data.title, datePublished: data.published_at, author: data.author ? { '@type': 'Person', name: data.author } : undefined } },
] : []);

export default function BlogPost() {
  const post = useLoaderData();
  const { t, lp } = useI18n();
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Link to={lp('/blog')} className="text-sm font-semibold text-brand-600 hover:underline">{t('blog.back')}</Link>
      <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">{post.title}</h1>
      <p className="mt-3 text-sm text-slate-500">{formatDate(post.published_at)}{post.author ? ` · ${post.author}` : ''}</p>
      {post.cover_url && <img src={post.cover_url} alt="" className="mt-8 aspect-video w-full rounded-card object-cover" />}
      <div className="mt-8"><Prose html={post.content_html} /></div>
    </article>
  );
}

import { useEffect, useState } from 'react';
import { Link, useLoaderData } from 'react-router';
import { Prose } from '~/components/blocks';
import { formatDate } from '~/lib/format';
import { load } from '~/lib/loaders';
import { seo } from '~/lib/seo';
import { useI18n } from '~/i18n';

/** @param {{ params: { slug: string }, request: Request }} args */
export async function loader({ params, request }) {
  return (await load(`/blogs/${encodeURIComponent(params.slug)}`)).data;
}

/** @param {{ data: any, location: { pathname: string } }} args */
export const meta = ({ data, location }) => (data ? [
  ...seo({ title: data.title, description: data.excerpt || data.title, image: data.cover_url, type: 'article' }),
  { 'script:ld+json': { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: data.title, datePublished: data.published_at, author: data.author ? { '@type': 'Person', name: data.author } : undefined } },
] : []);

export default function BlogPost() {
  const post = useLoaderData();
  const { t, lp } = useI18n();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(total > 0 ? Math.min(100, Math.max(0, (window.scrollY / total) * 100)) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <div
        aria-hidden="true"
        className="fixed left-0 top-0 z-50 h-1 bg-brand-500 transition-[width] duration-100"
        style={{ width: `${progress}%` }}
      />
      <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <Link to={lp('/blog')} className="text-sm font-semibold text-brand-600 hover:underline">{t('blog.back')}</Link>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">{post.title}</h1>
        <p className="mt-3 text-sm text-slate-500">{formatDate(post.published_at)}{post.author ? ` · ${post.author}` : ''}</p>
        {post.cover_url && <img src={post.cover_url} alt="" className="mt-8 aspect-video w-full rounded-card object-cover" />}
        <div className="mt-8"><Prose html={post.content_html} /></div>
      </article>
    </>
  );
}

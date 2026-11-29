import { Link, useLoaderData } from 'react-router';
import { Badge, Button, Card } from '~/components/ui';
import { Cover, Prose } from '~/components/blocks';
import { formatDate, formatINR } from '~/lib/format';
import { load, loadOr } from '~/lib/loaders';
import { seo } from '~/lib/seo';
import { localeFromPath, useI18n, withLocale } from '~/i18n';

/** @param {{ params: { slug: string }, request: Request }} args */
export async function loader({ params, request }) {
  const [course, reviews] = await Promise.all([
    load(withLocale(`/courses/${params.slug}`, request)),
    loadOr(`/courses/${params.slug}/reviews?limit=6`, { data: [] }),
  ]);
  return { course: course.data, reviews: reviews.data };
}

/** @param {{ data: any, location: { pathname: string } }} args */
export const meta = ({ data, location }) =>
  data ? [
    ...seo({ title: data.course.title, description: data.course.summary, image: data.course.cover_url, locale: localeFromPath(location.pathname) }),
    { 'script:ld+json': { '@context': 'https://schema.org', '@type': 'Course', name: data.course.title, description: data.course.summary, provider: { '@type': 'Organization', name: 'The Coding Science' } } },
  ] : [];

export default function CourseDetail() {
  const { course, reviews } = useLoaderData();
  const { t, lp } = useI18n();
  return (
    <div className="mx-auto grid max-w-7xl gap-10 px-4 pb-28 pt-10 sm:px-6 lg:grid-cols-[1fr_360px] lg:pb-10">
      <article>
        <nav aria-label={t('common.breadcrumb')} className="text-sm text-slate-500"><Link to={lp('/courses')} className="hover:underline">{t('courses.title')}</Link> / {course.title}</nav>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">{course.title}</h1>
        {course.summary && <p className="mt-3 text-lg text-slate-600 dark:text-slate-400">{course.summary}</p>}
        <div className="mt-4 flex flex-wrap gap-2">
          <Badge tone="neutral">{t(`level.${course.level}`)}</Badge>
          {course.duration && <Badge tone="neutral">{course.duration}</Badge>}
          {course.review_count > 0 && <Badge tone="warning">★ {course.rating} · {t('course.reviews', { count: course.review_count })}</Badge>}
        </div>

        {course.description_html && <section className="mt-10"><Prose html={course.description_html} /></section>}

        {course.modules.length > 0 && (
          <section aria-labelledby="curriculum" className="mt-12">
            <h2 id="curriculum" className="text-2xl font-bold">{t('course.curriculum')}</h2>
            <div className="mt-4 divide-y divide-slate-200 overflow-hidden rounded-card ring-1 ring-slate-200 dark:divide-slate-800 dark:ring-slate-800">
              {course.modules.map((/** @type {any} */ m, /** @type {number} */ i) => (
                <details key={m.id} className="group bg-white dark:bg-slate-900" open={i === 0}>
                  <summary className="flex cursor-pointer items-center justify-between px-5 py-4 font-semibold">
                    <span>{i + 1}. {m.title}</span>
                    <span className="text-sm font-normal text-slate-500">{t('course.lessons', { count: m.lessons.length })}</span>
                  </summary>
                  <ul className="space-y-2 px-5 pb-4 text-sm text-slate-600 dark:text-slate-400">
                    {m.lessons.map((/** @type {any} */ l, /** @type {number} */ j) => <li key={j}>• {typeof l === 'string' ? l : l.title}</li>)}
                  </ul>
                </details>
              ))}
            </div>
          </section>
        )}

        {course.trainer && (
          <section aria-labelledby="trainer" className="mt-12">
            <h2 id="trainer" className="text-2xl font-bold">{t('course.trainer')}</h2>
            <Card className="mt-4 flex gap-4">
              <div className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-full bg-brand-100 text-lg font-bold text-brand-700">
                {course.trainer.avatar_url ? <img src={course.trainer.avatar_url} alt="" className="size-full object-cover" /> : course.trainer.name[0]}
              </div>
              <div>
                <p className="font-bold">{course.trainer.name}</p>
                {course.trainer.experience_years != null && <p className="text-sm text-slate-500">{t('course.experience', { count: course.trainer.experience_years })}</p>}
                {course.trainer.bio && <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{course.trainer.bio}</p>}
              </div>
            </Card>
          </section>
        )}

        {reviews.length > 0 && (
          <section aria-labelledby="reviews" className="mt-12">
            <h2 id="reviews" className="text-2xl font-bold">{t('course.studentsSay')}</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {reviews.map((/** @type {any} */ r) => (
                <Card key={r.id}>
                  <p className="text-amber-500" aria-label={t('common.outOf5', { rating: r.rating })}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</p>
                  {r.body && <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">{r.body}</p>}
                  <p className="mt-3 text-xs text-slate-500">{r.author} · {formatDate(r.created_at)}</p>
                </Card>
              ))}
            </div>
          </section>
        )}
      </article>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <Card className="overflow-hidden p-0">
          <Cover src={course.cover_url} title={course.title} />
          <div className="space-y-4 p-6">
            <p className="text-3xl font-extrabold">{formatINR(course.price_paise)}</p>
            <Button to={`/checkout/course/${course.slug}`} size="lg" className="w-full">{t('common.enrollNow')}</Button>
            <p className="text-center text-xs text-slate-500">{t('course.payNote')}</p>
          </div>
        </Card>
      </aside>

      {/* Mobile: keep price + enroll in reach while reading. */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur lg:hidden dark:border-slate-800 dark:bg-slate-950/95">
        <span className="text-xl font-extrabold">{formatINR(course.price_paise)}</span>
        <Button to={`/checkout/course/${course.slug}`}>{t('common.enrollNow')}</Button>
      </div>
    </div>
  );
}

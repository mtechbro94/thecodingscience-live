import { useState } from 'react';
import { Link, useLoaderData } from 'react-router';
import { newsletterSchema } from '@tcs/shared';
import { Alert, Badge, Button, Card } from '~/components/ui';
import { CourseCard, TrackCard } from '~/components/blocks';
import { useApiForm } from '~/features/auth/useApiForm';
import { api } from '~/lib/api';
import { formatDate } from '~/lib/format';
import { loadOr } from '~/lib/loaders';
import { pageSeo } from '~/lib/seo';
import { useI18n, withLocale } from '~/i18n';


const STATS_MIN_STUDENTS = 100;
/** @param {any} args */
export const meta = (args) => pageSeo(args, undefined, 'meta.home');

/** @param {{ request: Request }} args */
export async function loader({ request }) {
  const l = (/** @type {string} */ p) => withLocale(p, request);
  const [courses, tracks, stories, blogs, stats] = await Promise.all([
    loadOr(l('/courses?featured=true&limit=4'), { data: [] }),
    loadOr(l('/tracks'), { data: [] }),
    loadOr(l('/stories'), { data: [] }),
    loadOr(l('/blogs?limit=3'), { data: [] }),
    loadOr('/stats/public', { data: null }),
  ]);
  return { courses: courses.data, tracks: tracks.data.slice(0, 3), stories: stories.data, blogs: blogs.data, stats: stats.data };
}

export const headers = () => ({ 'Cache-Control': 'public, max-age=60, s-maxage=300, stale-while-revalidate=3600' });

/** @param {{ title: string, link?: { to: string, label: string }, children: import('react').ReactNode, id: string }} props */
function Section({ title, link, children, id }) {
  const { lp } = useI18n();
  return (
    <section aria-labelledby={id} className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <div className="flex items-end justify-between gap-4">
        <h2 id={id} className="text-3xl font-extrabold tracking-tight">{title}</h2>
        {link && <Link to={lp(link.to)} className="text-sm font-semibold text-brand-600 hover:underline">{link.label} →</Link>}
      </div>
      <div className="mt-8">{children}</div>
    </section>
  );
}

function Newsletter() {
  const { t } = useI18n();
  const [done, setDone] = useState('');
  const { form, onSubmit, formError, fieldError, submitting } = useApiForm(newsletterSchema, async (values) => {
    setDone((await api('/newsletter', { body: values })).data.message);
  });
  return (
    <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
      <div className="rounded-card bg-brand-600 px-6 py-12 text-center text-white sm:px-12">
        <h2 className="text-2xl font-extrabold sm:text-3xl">{t('home.newsTitle')}</h2>
        <p className="mt-2 text-brand-100">{t('home.newsBody')}</p>
        {done ? <Alert tone="success" className="mx-auto mt-6 max-w-md">{done}</Alert> : (
          <form onSubmit={onSubmit} noValidate className="mx-auto mt-6 flex max-w-md flex-col gap-2 sm:flex-row">
            <label htmlFor="nl-email" className="sr-only">{t('home.emailLabel')}</label>
            <input id="nl-email" type="email" placeholder="you@example.com" autoComplete="email" {...form.register('email')}
              className="h-12 flex-1 rounded-xl bg-white px-4 text-slate-900 placeholder:text-slate-400" aria-invalid={fieldError('email') ? true : undefined} />
            <button disabled={submitting} className="h-12 rounded-xl bg-slate-900 px-6 font-semibold hover:bg-slate-800">{t('home.subscribe')}</button>
          </form>
        )}
        {(fieldError('email') || formError) && <p className="mt-2 text-sm text-amber-200">{fieldError('email') || formError}</p>}
      </div>
    </section>
  );
}

export default function Home() {
  const { courses, tracks, stories, blogs, stats } = useLoaderData();
  const { t, lp, locale } = useI18n();
  const PILLARS = /** @type {{ title: string, body: string }[]} */ (t('home.pillars', { returnObjects: true }));
  const STEPS = /** @type {string[]} */ (t('home.steps', { returnObjects: true }));
  return (
    <>
      <section className="relative overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_50%_0%,var(--color-brand-100),transparent)] dark:bg-[radial-gradient(60%_50%_at_50%_0%,var(--color-brand-900),transparent)]" />
        <div className="mx-auto max-w-7xl px-4 py-20 text-center sm:px-6 sm:py-28">
          <Badge>{t('home.badge')}</Badge>
          <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-extrabold tracking-tight sm:text-6xl">
            {t('home.titleA')}<span className="bg-gradient-to-r from-brand-600 to-accent-500 bg-clip-text text-transparent dark:from-brand-400 dark:to-accent-400">{t('home.titleB')}</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600 dark:text-slate-400">
            {t('home.intro')}
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Button to={lp('/courses')} size="lg">{t('home.browse')}</Button>
            <Button to={lp('/programs')} size="lg" variant="secondary">{t('home.seeTracks')}</Button>
          </div>
          {/* Only worth showing once the numbers impress; small early counts hurt more than they help. */}
          {stats && stats.students >= STATS_MIN_STUDENTS && (
            <dl className="mx-auto mt-14 flex max-w-xl justify-center gap-12">
              {[[t('home.stats.courses'), stats.courses], [t('home.stats.students'), stats.students], [t('home.stats.trainers'), stats.trainers]].filter(([, n]) => Number(n) > 0).map(([label, n]) => (
                <div key={label}><dt className="text-sm text-slate-500">{label}</dt><dd className="text-3xl font-extrabold">{Number(n).toLocaleString(locale === 'hi' ? 'hi-IN' : 'en-IN')}</dd></div>
              ))}
            </dl>
          )}
        </div>
      </section>

      <section aria-labelledby="pillars" className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
        <h2 id="pillars" className="sr-only">{t('home.why')}</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {PILLARS.map((p) => (
            <Card key={p.title}>
              <h3 className="text-lg font-bold">{p.title}</h3>
              <p className="mt-2 text-slate-600 dark:text-slate-400">{p.body}</p>
            </Card>
          ))}
        </div>
      </section>

      {courses.length > 0 && (
        <Section id="featured" title={t('home.featured')} link={{ to: '/courses', label: t('home.allCourses') }}>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{courses.map((/** @type {any} */ c) => <CourseCard key={c.id} course={c} />)}</div>
        </Section>
      )}

      {tracks.length > 0 && (
        <Section id="tracks" title={t('home.tracks')} link={{ to: '/programs', label: t('home.allPrograms') }}>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{tracks.map((/** @type {any} */ tr) => <TrackCard key={tr.id} track={tr} />)}</div>
        </Section>
      )}

      <section aria-labelledby="how" className="border-y border-slate-200 bg-white py-20 dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 id="how" className="text-3xl font-extrabold tracking-tight">{t('home.how')}</h2>
          <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s} className="flex gap-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-600 font-bold text-white">{i + 1}</span>
                <p className="pt-2 font-medium">{s}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {stories.length > 0 && (
        <Section id="stories" title={t('home.stories')}>
          <div className="grid gap-6 md:grid-cols-3">
            {stories.map((/** @type {any} */ s) => (
              <Card key={s.id}>
                {s.rating && <p className="text-amber-500" aria-label={t('common.outOf5', { rating: s.rating })}>{'★'.repeat(s.rating)}</p>}
                <blockquote className="mt-3 text-slate-700 dark:text-slate-300">“{s.body}”</blockquote>
                <p className="mt-4 font-bold">{s.name}</p>
                {s.title && <p className="text-sm text-slate-500">{s.title}</p>}
              </Card>
            ))}
          </div>
        </Section>
      )}

      {blogs.length > 0 && (
        <Section id="blog" title={t('home.fromBlog')} link={{ to: '/blog', label: t('home.allPosts') }}>
          <div className="grid gap-6 md:grid-cols-3">
            {blogs.map((/** @type {any} */ b) => (
              <Link key={b.id} to={lp(`/blog/${b.slug}`)} className="rounded-card bg-white p-6 ring-1 ring-slate-200 hover:ring-brand-300 dark:bg-slate-900 dark:ring-slate-800">
                <p className="text-xs text-slate-500">{formatDate(b.published_at)}</p>
                <p className="mt-2 font-bold">{b.title}</p>
                {b.excerpt && <p className="mt-1 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">{b.excerpt}</p>}
              </Link>
            ))}
          </div>
        </Section>
      )}

      <Newsletter />
    </>
  );
}

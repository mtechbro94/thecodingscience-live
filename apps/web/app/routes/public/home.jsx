import { useState } from 'react';
import { Link, useLoaderData } from 'react-router';
import { ArrowRight, BadgeCheck, Briefcase, CalendarDays, FolderGit2, Languages, Route, Star, Video } from 'lucide-react';
import { newsletterSchema } from '@tcs/shared';
import { Alert, Button, Card, Stars } from '~/components/ui';
import { Cover, CourseCard, Photo, TeamGrid, TrackCard } from '~/components/blocks';
import { nextStart } from '~/components/blocks/CourseCard.jsx';
import { POST_COVERS } from '~/components/blocks/Cover.jsx';
import { useApiForm } from '~/features/auth/useApiForm';
import { api } from '~/lib/api';
import { formatDate } from '~/lib/format';
import { loadOr } from '~/lib/loaders';
import { pageSeo } from '~/lib/seo';
import { useI18n } from '~/i18n';

const STATS_MIN_STUDENTS = 100;
/** Show the average rating only once enough reviews back it up. */
const RATING_MIN_REVIEWS = 10;
const PILLAR_ICONS = [Video, Route, Briefcase];
/** @param {any} args */
export const meta = (args) => pageSeo(args, undefined, 'meta.home');

export async function loader() {
  const [courses, tracks, team, stories, blogs, stats] = await Promise.all([
    loadOr('/courses?featured=true&limit=4', { data: [] }),
    loadOr('/tracks', { data: [] }),
    loadOr('/team', { data: [] }),
    loadOr('/stories', { data: [] }),
    loadOr('/blogs?limit=3', { data: [] }),
    loadOr('/stats/public', { data: null }),
  ]);
  return { courses: courses.data, tracks: tracks.data.slice(0, 3), team: team.data, stories: stories.data, blogs: blogs.data, stats: stats.data };
}

export const headers = () => ({ 'Cache-Control': 'public, max-age=60, s-maxage=300, stale-while-revalidate=3600' });

/** @param {{ title: string, subtitle?: string, link?: { to: string, label: string }, children: import('react').ReactNode, id: string }} props */
function Section({ title, subtitle, link, children, id }) {
  const { lp } = useI18n();
  return (
    <section aria-labelledby={id} className="reveal mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 id={id} className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h2>
          {subtitle && <p className="mt-2 max-w-2xl text-slate-600 dark:text-slate-400">{subtitle}</p>}
        </div>
        {link && <Link to={lp(link.to)} className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-sm font-semibold text-brand-600 hover:underline dark:text-brand-300">{link.label}<ArrowRight aria-hidden="true" className="size-4" /></Link>}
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
    <section className="reveal mx-auto max-w-7xl px-4 pb-20 sm:px-6">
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
  const { courses, tracks, team, stories, blogs, stats } = useLoaderData();
  const { t, lp, locale } = useI18n();
  const PILLARS = /** @type {{ title: string, body: string }[]} */ (t('home.pillars', { returnObjects: true }));
  const STEPS = /** @type {string[]} */ (t('home.steps', { returnObjects: true }));
  const next = /** @type {{ c: any, at: Date }[]} */ (/** @type {any[]} */ (courses).map((c) => ({ c, at: nextStart(c) })).filter((x) => x.at)).sort((a, b) => Number(a.at) - Number(b.at))[0];
  const fmtDate = (/** @type {Date} */ d) => d.toLocaleDateString(`${locale}-IN`, { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' });
  const trust = [
    [Languages, t('home.trust.live')],
    [BadgeCheck, t('home.trust.cert')],
    [FolderGit2, t('home.trust.projects')],
    ...(stats?.reviews >= RATING_MIN_REVIEWS ? [[Star, t('home.trust.rating', { rating: stats.rating })]] : []),
  ];
  const cols = (/** @type {number} */ n) => (n >= 4 ? 'sm:grid-cols-2 lg:grid-cols-4' : 'sm:grid-cols-2 lg:grid-cols-3');
  return (
    <>
      <section className="relative isolate overflow-hidden bg-brand-900 text-white">
        <Photo name="hero-class" priority className="settle absolute inset-0 -z-20 size-full" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-brand-900/85 lg:bg-transparent lg:bg-gradient-to-r lg:from-brand-900 lg:via-brand-900/90 lg:to-brand-900/45" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgb(255_255_255/0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgb(255_255_255/0.05)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:linear-gradient(to_right,black,transparent_70%)]" />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 sm:py-28 lg:grid-cols-[1fr_360px]">
          <div className="rise">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm font-medium text-white ring-1 ring-white/20">
              <span aria-hidden="true" className="relative flex size-2"><span className="absolute inline-flex size-full animate-ping rounded-full bg-accent-400 opacity-75 motion-reduce:hidden" /><span className="relative inline-flex size-2 rounded-full bg-accent-500" /></span>
              {t('home.badge')}
            </p>
            <h1 className="mt-6 max-w-3xl text-4xl font-extrabold leading-[1.08] tracking-tight text-balance sm:text-6xl">{t('home.title')}</h1>
            <p className="mt-6 max-w-2xl text-lg text-brand-100 sm:text-xl">{t('home.intro')}</p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Button to={lp('/courses')} size="lg" variant="light">{t('home.browse')}<ArrowRight aria-hidden="true" className="size-4" /></Button>
              <Button to={lp('/programs')} size="lg" variant="outlineLight">{t('home.seeTracks')}</Button>
            </div>
            <ul className="mt-12 flex max-w-3xl flex-wrap gap-x-8 gap-y-3 text-sm text-brand-100">
              {trust.map(([Icon, label]) => {
                const I = /** @type {import('lucide-react').LucideIcon} */ (Icon);
                return <li key={/** @type {string} */ (label)} className="flex items-center gap-2"><I aria-hidden="true" className="size-4 shrink-0 text-white" />{/** @type {string} */ (label)}</li>;
              })}
            </ul>
            {stats && stats.students >= STATS_MIN_STUDENTS && (
              <dl className="mt-10 flex flex-wrap gap-10 border-t border-white/15 pt-8">
                {[[t('home.stats.courses'), stats.courses], [t('home.stats.students'), stats.students], [t('home.stats.trainers'), stats.trainers]].filter(([, n]) => Number(n) > 0).map(([label, n]) => (
                  <div key={label}><dt className="text-sm text-brand-200">{label}</dt><dd className="text-3xl font-extrabold">{Number(n).toLocaleString('en-IN')}</dd></div>
                ))}
              </dl>
            )}
          </div>
          {next && (
            <Link to={lp(`/courses/${next.c.slug}`)} className="rise-late group block rounded-card bg-white p-6 text-slate-900 shadow-2xl ring-1 ring-black/5 transition hover:-translate-y-0.5 dark:bg-slate-900 dark:text-slate-100 dark:ring-white/10">
              <p className="flex items-center gap-2 text-sm font-semibold text-accent-600 dark:text-accent-400"><CalendarDays aria-hidden="true" className="size-4" />{t('home.nextBatch')}</p>
              <p className="mt-3 text-xl font-bold leading-snug">{next.c.title}</p>
              <p className="mt-1 text-slate-600 dark:text-slate-400">{t('home.starts', { date: fmtDate(next.at) })}</p>
              {next.c.seats_left > 0 && next.c.seats_left <= 10 && <p className="mt-1 text-sm font-semibold text-accent-600 dark:text-accent-400">{t('course.seatsLeft', { count: next.c.seats_left })}</p>}
              <p className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 group-hover:gap-2 dark:text-brand-300">{t('home.viewCourse')}<ArrowRight aria-hidden="true" className="size-4 transition-all" /></p>
            </Link>
          )}
        </div>
      </section>

      <section aria-labelledby="pillars" className="reveal mx-auto max-w-7xl px-4 pt-16 sm:px-6 sm:pt-20">
        <h2 id="pillars" className="sr-only">{t('home.why')}</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {PILLARS.map((p, i) => {
            const Icon = PILLAR_ICONS[i] ?? Video;
            return (
              <Card key={p.title} className="flex gap-4 md:block">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-900/50 dark:text-brand-200"><Icon aria-hidden="true" className="size-5" /></span>
                <div>
                  <h3 className="text-lg font-bold md:mt-4">{p.title}</h3>
                  <p className="mt-1 text-slate-600 md:mt-2 dark:text-slate-400">{p.body}</p>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {courses.length > 0 && (
        <Section id="featured" title={t('home.featured')} link={{ to: '/courses', label: t('home.allCourses') }}>
          <div className={`grid gap-6 ${cols(courses.length)}`}>{courses.map((/** @type {any} */ c) => <CourseCard key={c.id} course={c} />)}</div>
        </Section>
      )}

      <section aria-labelledby="ai" className="relative isolate overflow-hidden bg-slate-950 text-white">
        <Photo name="ai-circuit" className="absolute inset-0 -z-20 size-full opacity-60" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-slate-950 via-slate-950/85 to-slate-950/30" />
        <div className="reveal mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24">
          <h2 id="ai" className="max-w-xl text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">{t('home.aiTitle')}</h2>
          <p className="mt-4 max-w-xl text-lg text-slate-300">{t('home.aiBody')}</p>
          <Button to={lp('/courses')} size="lg" variant="light" className="mt-8">{t('home.aiCta')}<ArrowRight aria-hidden="true" className="size-4" /></Button>
        </div>
      </section>

      {tracks.length > 0 && (
        <Section id="tracks" title={t('home.tracks')} subtitle={t('home.tracksIntro')} link={{ to: '/programs', label: t('home.allPrograms') }}>
          <div className={`grid gap-6 ${cols(tracks.length)}`}>{tracks.map((/** @type {any} */ tr) => <TrackCard key={tr.id} track={tr} />)}</div>
        </Section>
      )}

      <section aria-labelledby="how" className="border-y border-slate-200 bg-white py-20 dark:border-slate-800 dark:bg-slate-900">
        <div className="reveal mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2">
          <Photo name="mentor" sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-[4/3] w-full rounded-card shadow-lg" />
          <div>
            <h2 id="how" className="text-2xl font-extrabold tracking-tight sm:text-3xl">{t('home.how')}</h2>
            <p className="mt-3 text-lg text-slate-600 dark:text-slate-400">{t('home.howIntro')}</p>
            <ol className="mt-8 space-y-6">
              {STEPS.map((s, i) => (
                <li key={s} className="flex items-center gap-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-600 font-bold text-white">{i + 1}</span>
                  <p className="font-medium">{s}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {team.length > 0 && (
        <Section id="team" title={t('home.team')} link={{ to: '/about', label: t('home.meetTeam') }}>
          <TeamGrid members={team} />
        </Section>
      )}

      {stories.length > 0 && (
        <Section id="stories" title={t('home.stories')}>
          <div className="grid gap-6 md:grid-cols-3">
            {stories.map((/** @type {any} */ s) => (
              <Card key={s.id} className="flex flex-col">
                {s.rating && <Stars rating={s.rating} />}
                <blockquote className="mt-4 flex-1 text-slate-700 dark:text-slate-300">“{s.body}”</blockquote>
                <div className="mt-6 flex items-center gap-3">
                  {s.photo_url
                    ? <img src={s.photo_url} alt="" loading="lazy" className="size-11 rounded-full object-cover" />
                    : <span aria-hidden="true" className="grid size-11 place-items-center rounded-full bg-brand-100 font-bold text-brand-700 dark:bg-brand-900 dark:text-brand-200">{s.name.split(/\s+/).map((/** @type {string} */ w) => w[0]).slice(0, 2).join('')}</span>}
                  <div>
                    <p className="font-bold">{s.name}</p>
                    {s.title && <p className="text-sm text-slate-500">{s.title}</p>}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </Section>
      )}

      {blogs.length > 0 && (
        <Section id="blog" title={t('home.fromBlog')} link={{ to: '/blog', label: t('home.allPosts') }}>
          <div className="grid gap-6 md:grid-cols-3">
            {blogs.map((/** @type {any} */ b) => (
              <Link key={b.id} to={lp(`/blog/${b.slug}`)} className="group overflow-hidden rounded-card bg-white shadow-sm ring-1 ring-slate-200 transition hover:shadow-lg dark:bg-slate-900 dark:ring-slate-800">
                <Cover src={b.cover_url} title={b.title} fallback={POST_COVERS} />
                <div className="p-5">
                  <p className="text-xs text-slate-500">{formatDate(b.published_at)}</p>
                  <p className="mt-2 font-bold group-hover:text-brand-600 dark:group-hover:text-brand-300">{b.title}</p>
                  {b.excerpt && <p className="mt-1 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">{b.excerpt}</p>}
                </div>
              </Link>
            ))}
          </div>
        </Section>
      )}

      <Newsletter />
    </>
  );
}

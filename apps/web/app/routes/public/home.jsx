import { useState } from 'react';
import { Link, useLoaderData } from 'react-router';
import { ArrowRight, BadgeCheck, Bot, Briefcase, CalendarDays, Check, Code2, FolderGit2, GraduationCap, Languages, Presentation, Star, Trophy } from 'lucide-react';
import { newsletterSchema } from '@tcs/shared';
import { Alert, Badge, Button, Card, Stars } from '~/components/ui';
import { Cover, CourseCard, Photo, TeamGrid } from '~/components/blocks';
import { nextStart } from '~/components/blocks/CourseCard.jsx';
import { trainerInitials } from '~/components/blocks/TeamGrid.jsx';
import { useApiForm } from '~/features/auth/useApiForm';
import { api } from '~/lib/api';
import { cn } from '~/lib/cn';
import { formatDate } from '~/lib/format';
import { loadOr } from '~/lib/loaders';
import { useCountUp } from '~/lib/motion';
import { pageSeo } from '~/lib/seo';
import { useI18n } from '~/i18n';

const STATS_MIN_STUDENTS = 100;
/** Show the average rating only once enough reviews back it up. */
const RATING_MIN_REVIEWS = 10;
/** @param {any} args */
export const meta = (args) => [
  ...pageSeo(args, undefined, 'meta.home', {
    keywords: 'The Coding Science, coding classes Kashmir, AI courses Jammu and Kashmir, Python course Srinagar, Generative AI course India, Data Science internship, Agentic AI training',
  }),
  {
    'script:ld+json': {
      '@context': 'https://schema.org',
      '@type': 'EducationalOrganization',
      name: 'The Coding Science',
      url: 'https://thecodingscience.com',
      logo: 'https://thecodingscience.com/brand/og.png',
      description: "Jammu & Kashmir's coding and AI academy offering live mentor-led courses, free industrial trainings, monthly workshops, and institutional AI solutions.",
      email: 'admin@thecodingscience.com',
      telephone: '+91-99067-32680',
      address: {
        '@type': 'PostalAddress',
        addressRegion: 'Jammu & Kashmir',
        addressCountry: 'IN',
      },
      areaServed: ['Jammu & Kashmir', 'Srinagar', 'Jammu', 'India'],
      sameAs: [
        'https://instagram.com/thecodingscience',
        'https://youtube.com/@thecodingscience_jk',
        'https://www.facebook.com/thecodingsciencejk',
        'https://linkedin.com/company/the-coding-science',
        'https://t.me/thecodingscience_jk',
      ],
    },
  },
  {
    'script:ld+json': {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'The Coding Science',
      url: 'https://thecodingscience.com',
      potentialAction: {
        '@type': 'SearchAction',
        target: 'https://thecodingscience.com/search?q={search_term_string}',
        'query-input': 'required name=search_term_string',
      },
    },
  },
];

export async function loader() {
  const [courses, tracks, team, stories, blogs, workshops, stats] = await Promise.all([
    loadOr('/courses?featured=true&limit=4', { data: [] }),
    loadOr('/tracks', { data: [] }),
    loadOr('/team', { data: [] }),
    loadOr('/stories', { data: [] }),
    loadOr('/blogs?limit=3', { data: [] }),
    loadOr('/workshops', { data: [] }),
    loadOr('/stats/public', { data: null }),
  ]);
  return { courses: courses.data, tracks: tracks.data.slice(0, 3), team: team.data, stories: stories.data, blogs: blogs.data, workshops: workshops.data.slice(0, 2), stats: stats.data };
}

export const headers = () => ({ 'Cache-Control': 'public, max-age=15, s-maxage=30, stale-while-revalidate=60' });

/** @param {{ title: string, subtitle?: string, link?: { to: string, label: string }, children: import('react').ReactNode, id: string, className?: string }} props */
function Section({ title, subtitle, link, children, id, className }) {
  const { lp } = useI18n();
  return (
    <section aria-labelledby={id} className={cn('mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24', className)}>
      <div className="reveal flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div>
          <h2 id={id} className="max-w-2xl text-2xl font-bold leading-tight tracking-tight text-balance sm:text-3xl">{title}</h2>
          {subtitle && <p className="mt-3 max-w-xl text-slate-600 dark:text-slate-400">{subtitle}</p>}
        </div>
        {link && (
          <Link to={lp(link.to)} className="group inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 underline-offset-4 hover:underline dark:text-brand-300">
            {link.label}
            <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        )}
      </div>
      <div className="mt-10">{children}</div>
    </section>
  );
}

/** Animated number. @param {{ n: number }} props */
function Counter({ n }) {
  const { ref, value } = useCountUp(n);
  return <span ref={ref}>{value.toLocaleString('en-IN')}</span>;
}

const LEVEL_LABEL = ['Beginner', 'Intermediate', 'Advanced'];
const TRACK_PER_COURSE = /** @type {Record<string, [string, string]>} */ ({
  'ai-explorers': ['₹999 / course', '₹3,999'],
  'ai-innovators': ['₹1,999 / course', '₹5,999'],
  'ai-architects': ['₹4,999 / course', '₹9,999'],
});

/** Sleek glassmorphic 3-stage learning ladder for the Hero section (per-course pricing only). @param {{ tracks: any[] }} props */
function Ladder({ tracks }) {
  const { t, lp } = useI18n();
  if (!tracks.length) return null;
  return (
    <div className="rise-late rounded-2xl border border-white/15 bg-slate-900/75 p-3 shadow-[0_24px_48px_-24px_rgba(0,0,0,0.65)] backdrop-blur-md">
      <div className="flex items-center justify-between px-4 pb-2 pt-2">
        <p className="text-xs font-bold uppercase tracking-wider text-brand-300">{t('home.tracks')}</p>
        <span className="rounded-full bg-accent-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-accent-400">Pay Per Course</span>
      </div>
      <ol className="space-y-1">
        {tracks.map((tr, i) => {
          const fee = TRACK_PER_COURSE[tr.slug];
          return (
            <li key={tr.id}>
              <Link to={lp(`/career-tracks/${tr.slug}`)} className="group flex items-center gap-4 rounded-xl px-4 py-3.5 transition-colors hover:bg-white/[0.08]">
                <span className="font-display grid size-10 shrink-0 place-items-center rounded-full bg-brand-500/25 text-base font-bold text-brand-300 ring-1 ring-brand-400/30">{i + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="font-display block text-base font-semibold leading-tight text-white">{tr.name}</span>
                  <span className="mt-0.5 block text-xs text-slate-300">
                    {LEVEL_LABEL[i] ?? ''} · {t('common.courseCount', { count: Number(tr.course_count || 0) })}{tr.duration ? ` · ${tr.duration}` : ''}
                  </span>
                </span>
                {fee && (
                  <span className="tabular-nums shrink-0 text-right">
                    <span className="block text-sm font-bold text-white">{fee[0]}</span>
                    <s className="block text-xs text-slate-400">{fee[1]}</s>
                  </span>
                )}
                <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-300" />
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

const TECH_STACK = ['Python', 'React & Node.js', 'PostgreSQL', 'PyTorch', 'LLMs & RAG', 'AI Agents & MCP', 'Power BI & SQL', 'Docker & MLOps'];
const PERSONA_PICKS = [
  'New to coding / Class 6+',
  'Know Python basics / College',
  'Building production AI & Agents',
];

/** Tabbed programme detail. @param {{ tracks: any[] }} props */
function PathwayExplorer({ tracks }) {
  const { t, lp } = useI18n();
  const [selectedIdx, setSelectedIdx] = useState(0);
  if (!tracks.length) return null;
  const active = tracks[selectedIdx] ?? tracks[0];
  const outcomes = Array.isArray(active.outcomes) && active.outcomes.length
    ? active.outcomes.slice(0, 4)
    : ['Live mentor-led weekly classes', 'Recorded revision sessions', 'Hands-on weekly projects & labs', 'Verified completion certificate'];

  return (
    <section aria-labelledby="pathway-explorer" className="border-y border-slate-900/10 bg-slate-100 dark:border-white/10 dark:bg-slate-900/50">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="reveal flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div>
            <h2 id="pathway-explorer" className="max-w-2xl text-2xl font-bold leading-tight tracking-tight text-balance sm:text-3xl">{t('home.tracks')}</h2>
            <p className="mt-3 max-w-xl text-slate-600 dark:text-slate-400">{t('home.tracksIntro')}</p>
          </div>
          <Link to={lp('/programs')} className="group inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 underline-offset-4 hover:underline dark:text-brand-300">
            {t('home.allPrograms')}<ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-slate-500">Where are you starting?</span>
          {PERSONA_PICKS.slice(0, tracks.length).map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              className={cn(
                'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors',
                selectedIdx === idx
                  ? 'bg-brand-700 text-white dark:bg-brand-400 dark:text-slate-950'
                  : 'bg-white text-slate-700 ring-1 ring-slate-900/10 hover:ring-brand-500/40 dark:bg-slate-900 dark:text-slate-300 dark:ring-white/10',
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="reveal mt-10 grid gap-6 lg:grid-cols-[20rem_1fr]">
          <div role="tablist" aria-label={t('home.tracks')} className="flex flex-col gap-2">
            {tracks.map((tr, idx) => {
              const on = idx === selectedIdx;
              return (
                <button
                  key={tr.id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => setSelectedIdx(idx)}
                  className={cn(
                    'flex w-full items-center gap-4 rounded-xl border p-4 text-left transition-colors',
                    on
                      ? 'border-brand-700 bg-brand-700 text-white dark:border-brand-300 dark:bg-brand-300 dark:text-slate-950'
                      : 'border-slate-900/10 bg-white hover:border-slate-900/30 dark:border-white/10 dark:bg-slate-900 dark:hover:border-white/30',
                  )}
                >
                  <span className="font-display text-2xl font-semibold opacity-70">{idx + 1}</span>
                  <span>
                    <span className="font-display block text-lg font-semibold leading-tight">{tr.name}</span>
                    <span className={cn('mt-0.5 block text-sm', on ? 'opacity-80' : 'text-slate-600 dark:text-slate-400')}>
                      {t('common.courseCount', { count: Number(tr.course_count || 0) })}{tr.duration ? ` · ${tr.duration}` : ''}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <div role="tabpanel" className="flex flex-col justify-between rounded-2xl border border-slate-900/10 bg-white p-6 sm:p-9 dark:border-white/10 dark:bg-slate-900">
            <div key={active.id} className="page-in">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  {active.badge && <Badge>{active.badge}</Badge>}
                  <h3 className="mt-3 text-3xl font-semibold sm:text-4xl">{active.name}</h3>
                </div>
                <div className="tabular-nums flex items-baseline gap-2">
                  {TRACK_PER_COURSE[active.slug] ? (
                    <>
                      <span className="font-display text-2xl font-bold text-brand-700 dark:text-brand-300">{TRACK_PER_COURSE[active.slug][0]}</span>
                      <s className="text-sm text-slate-500">{TRACK_PER_COURSE[active.slug][1]}</s>
                    </>
                  ) : (
                    <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">Pay per course</span>
                  )}
                </div>
              </div>
              {active.summary && <p className="mt-4 max-w-2xl text-slate-600 dark:text-slate-300">{active.summary}</p>}
              <ul className="mt-7 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                {outcomes.map((/** @type {string} */ item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-300">
                    <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-600 dark:text-brand-300" strokeWidth={2.5} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-9 flex flex-wrap items-center justify-between gap-4 border-t border-slate-900/10 pt-6 dark:border-white/10">
              <p className="text-sm text-slate-500 dark:text-slate-400">{t('track.oneEnrollment')}</p>
              <Button to={lp(`/career-tracks/${active.slug}`)}>
                View pathway curriculum<ArrowRight aria-hidden="true" className="size-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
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
    <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 sm:pb-24">
      <div className="reveal relative isolate grid items-center gap-8 overflow-hidden rounded-2xl bg-brand-900 px-6 py-12 text-white sm:px-12 lg:grid-cols-[1fr_28rem] dark:bg-slate-900 dark:ring-1 dark:ring-white/10">
        <Photo name="ai-circuit" alt="" className="pointer-events-none absolute inset-0 -z-20 size-full object-cover opacity-35" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-brand-950/90 via-brand-900/75 to-slate-950/60" />
        <div>
          <h2 className="max-w-xl text-2xl font-bold leading-tight tracking-tight sm:text-3xl">{t('home.newsTitle')}</h2>
          <p className="mt-3 max-w-xl text-brand-200">{t('home.newsBody')}</p>
        </div>
        <div>
          {done ? <Alert tone="success">{done}</Alert> : (
            <form onSubmit={onSubmit} noValidate className="flex flex-col gap-2 sm:flex-row">
              <label htmlFor="nl-email" className="sr-only">{t('home.emailLabel')}</label>
              <input id="nl-email" type="email" placeholder="you@example.com" autoComplete="email" {...form.register('email')}
                className="h-12 flex-1 rounded-lg border border-white/25 bg-white/10 px-4 text-sm text-white placeholder:text-brand-300" aria-invalid={fieldError('email') ? true : undefined} />
              <Button variant="light" size="lg" disabled={submitting} type="submit">{t('home.subscribe')}</Button>
            </form>
          )}
          {(fieldError('email') || formError) && <p className="mt-3 text-sm text-accent-400">{fieldError('email') || formError}</p>}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const { courses, tracks, team, stories, blogs, workshops, stats } = useLoaderData();
  const { t, lp, locale } = useI18n();
  const PILLARS = /** @type {{ title: string, body: string }[]} */ (t('home.pillars', { returnObjects: true }));
  const STEPS = /** @type {string[]} */ (t('home.steps', { returnObjects: true }));
  const next = /** @type {{ c: any, at: Date }[]} */ (/** @type {any[]} */ (courses).map((c) => ({ c, at: nextStart(c) })).filter((x) => x.at)).sort((a, b) => Number(a.at) - Number(b.at))[0];
  const fmtDate = (/** @type {Date} */ d) => d.toLocaleDateString(`${locale}-IN`, { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' });
  const trust = [
    [Languages, t('home.trust.live')],
    [BadgeCheck, t('home.trust.cert')],
    [FolderGit2, t('home.trust.projects')],
    [Briefcase, t('home.trust.internships')],
    ...(stats?.reviews >= RATING_MIN_REVIEWS ? [[Star, t('home.trust.rating', { rating: stats.rating })]] : []),
  ];
  const heroStats = /** @type {[string, number][]} */ ([
    [t('home.stats.courses'), Number(stats?.courses ?? 0)],
    ...(stats?.students >= STATS_MIN_STUDENTS ? [[t('home.stats.students'), Number(stats.students)]] : []),
    [t('home.stats.mentors'), Math.max(team.length, Number(stats?.trainers ?? 0))],
  ]).filter(([, n]) => n > 0);
  const faces = /** @type {any[]} */ (team).slice(0, 5);

  return (
    <>
      <section className="relative isolate overflow-hidden bg-slate-950 text-white">
        <Photo
          name="hero-class"
          alt=""
          priority
          className="pointer-events-none absolute inset-0 -z-20 size-full scale-[1.02] object-cover opacity-70"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-slate-950/92 via-slate-950/78 to-brand-950/58"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,rgba(226,154,36,0.22),transparent_55%)]"
        />
        <div className="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 sm:pb-24 sm:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-16">
          <div className="rise min-w-0">
            <p className="inline-flex items-center gap-2 text-sm font-medium text-brand-300">
              <span aria-hidden="true" className="h-px w-8 bg-accent-400" />{t('home.badge')}
            </p>
            <h1 className="mt-5 whitespace-pre-line text-3xl font-bold leading-[1.1] tracking-tight text-white drop-shadow-sm sm:text-5xl lg:text-[3.25rem]">{t('home.title')}</h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-200">{t('home.intro')}</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button to={lp('/courses')} size="lg">{t('home.browse')}<ArrowRight aria-hidden="true" className="size-4" /></Button>
              <Button to={lp('/programs')} size="lg" variant="secondary" className="border-white/25 bg-white/10 text-white hover:bg-white/20 backdrop-blur-sm">{t('home.seeTracks')}</Button>
            </div>
            <ul className="mt-8 grid gap-x-6 gap-y-3 text-sm text-slate-100 sm:grid-cols-2">
              {trust.map(([Icon, label]) => {
                const I = /** @type {any} */ (Icon);
                return (
                  <li key={/** @type {string} */ (label)} className="flex items-start gap-2.5">
                    <I aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-300" />{/** @type {string} */ (label)}
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="min-w-0 space-y-4">
            <Ladder tracks={tracks} />
            {next && (
              <Link to={lp(`/courses/${next.c.slug}`)} className="rise-late group flex items-center gap-4 rounded-xl border border-accent-400/40 bg-slate-900/80 p-4 text-white backdrop-blur-md transition-colors hover:bg-slate-900/95">
                <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-accent-400/25 text-accent-400"><CalendarDays aria-hidden="true" className="size-5" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-white">{t('home.nextBatch')} · {t('home.starts', { date: fmtDate(next.at) })}</span>
                  <span className="block truncate text-sm text-slate-300">{next.c.title}</span>
                  {next.c.seats_left > 0 && next.c.seats_left <= 10 && <span className="block text-xs font-medium text-accent-400">{t('course.seatsLeft', { count: next.c.seats_left })}</span>}
                </span>
                <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5" />
              </Link>
            )}
          </div>
        </div>

        {(heroStats.length > 0 || faces.length > 0) && (
          <div className="mt-14 flex flex-wrap items-center gap-x-12 gap-y-6 border-t border-white/15 pt-8">
            {faces.length > 0 && (
              <div className="flex items-center gap-4">
                <div className="flex -space-x-3">
                  {faces.map((m) => m.photo_url
                    ? <img key={m.id} src={m.photo_url} alt="" loading="lazy" className="size-12 rounded-full object-cover object-top ring-2 ring-slate-950" />
                    : <span key={m.id} aria-hidden="true" className="font-display grid size-12 place-items-center rounded-full bg-brand-500 text-sm font-semibold text-white ring-2 ring-slate-950">{trainerInitials(m.name)}</span>)}
                </div>
                <span className="max-w-[10rem] text-sm leading-snug text-slate-200">{t('home.mentorsLabel')}</span>
              </div>
            )}
            <dl className="tabular-nums flex gap-10">
              {heroStats.map(([label, n]) => (
                <div key={label}>
                  <dd className="font-display text-4xl font-semibold text-white"><Counter n={n} /></dd>
                  <dt className="mt-0.5 text-sm text-slate-300">{label}</dt>
                </div>
              ))}
            </dl>
          </div>
        )}
        </div>
      </section>

      <div className="border-b border-slate-900/10 bg-white/80 dark:border-white/10 dark:bg-slate-900/40">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Industry Tools You Master</span>
          <div className="flex flex-wrap items-center gap-2">
            {TECH_STACK.map((tech) => (
              <span key={tech} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 ring-1 ring-slate-900/[0.06] dark:bg-white/[0.06] dark:text-slate-200 dark:ring-white/10">
                {tech}
              </span>
            ))}
          </div>
        </div>
      </div>

      <PathwayExplorer tracks={tracks} />

      <section aria-labelledby="pillars" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
        <h2 id="pillars" className="reveal max-w-2xl text-2xl font-bold leading-tight tracking-tight text-balance sm:text-3xl">{t('home.why')}</h2>
        <div className="stagger mt-10 grid gap-x-10 gap-y-10 md:grid-cols-3">
          {PILLARS.map((p, i) => (
            <div key={p.title} className="border-t-2 border-brand-700 pt-5 dark:border-brand-300">
              <span className="font-display text-sm font-semibold text-accent-700 dark:text-accent-400">0{i + 1}</span>
              <h3 className="mt-2 text-xl font-semibold leading-snug">{p.title}</h3>
              <p className="mt-3 leading-relaxed text-slate-600 dark:text-slate-400">{p.body}</p>
            </div>
          ))}
        </div>
      </section>

      {courses.length > 0 && (
        <Section id="featured" title={t('home.featured')} link={{ to: '/courses', label: t('home.allCourses') }} className="pt-0 sm:pt-0">
          <div className="stagger grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {courses.map((/** @type {any} */ c) => <CourseCard key={c.id} course={c} />)}
          </div>
        </Section>
      )}

      <section aria-labelledby="home-services" className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 sm:pb-24">
        <div className="reveal rounded-2xl border border-slate-900/10 bg-white p-6 shadow-sm sm:p-10 dark:border-white/10 dark:bg-slate-900/70">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-700 dark:text-brand-300">For Businesses, Schools &amp; Educators</p>
              <h2 id="home-services" className="mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">Automation, Custom Apps &amp; AI Workshops</h2>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Button to={lp('/services')} variant="secondary" size="sm">Explore Services</Button>
              <Button to={lp('/contact')} size="sm">Connect With Us<ArrowRight aria-hidden="true" className="size-3.5" /></Button>
            </div>
          </div>
          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              [Bot, 'Business Automation', 'AI workflows, CRM sync & WhatsApp/email automation.'],
              [Code2, 'Web & App Development', 'Fast websites, portals & custom business software.'],
              [GraduationCap, 'Teacher AI Training', 'Faculty upskilling for modern AI-assisted classrooms.'],
              [Trophy, 'Student Workshops & Hackathons', 'Hands-on AI toolkits & school-level AI hackathons.'],
            ].map(([Icon, title, body]) => {
              const I = /** @type {any} */ (Icon);
              return (
                <Link key={/** @type {string} */ (title)} to={lp('/services')} className="group rounded-xl border border-slate-900/10 bg-slate-50/70 p-4 transition-colors hover:border-brand-500/40 dark:border-white/10 dark:bg-slate-950/50">
                  <I aria-hidden="true" className="size-5 text-brand-700 dark:text-brand-300" />
                  <h3 className="mt-3 text-base font-semibold transition-colors group-hover:text-brand-700 dark:group-hover:text-brand-300">{/** @type {string} */ (title)}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{/** @type {string} */ (body)}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section aria-labelledby="capstones" className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 sm:pb-24">
        <div className="reveal flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-700 dark:text-brand-300">What Learners Ship</p>
            <h2 id="capstones" className="mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">Real Capstones Built Across Our Tracks</h2>
          </div>
          <Link to={lp('/programs')} className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 hover:underline dark:text-brand-300">
            See all programmes<ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
        <div className="stagger mt-8 grid gap-6 md:grid-cols-3">
          {[
            ['AI Explorers · Beginner', 'Family Digital Safety & Python Projects', 'Interactive cybersecurity guides, Scratch games, Python automations, and starter GenAI apps defended live.', ['Python', 'HTML/CSS', 'GenAI']],
            ['AI Innovators · Intermediate', 'Full-Stack Web & Orchard ML Predictors', 'Production React + PostgreSQL apps, SQL & Power BI KPI dashboards, and deployed scikit-learn predictors.', ['React', 'PostgreSQL', 'scikit-learn']],
            ['AI Architects · Advanced', 'Multilingual Tourism RAG & AI Agents', 'Cited document assistants, computer-vision classifiers, and tool-calling MCP agents with automated evals.', ['PyTorch', 'RAG', 'AI Agents']],
          ].map(([stage, title, desc, tags]) => (
            <Card key={/** @type {string} */ (title)} className="flex flex-col p-6">
              <Badge tone="brand" className="self-start">{/** @type {string} */ (stage)}</Badge>
              <h3 className="mt-4 text-lg font-bold leading-snug">{/** @type {string} */ (title)}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{/** @type {string} */ (desc)}</p>
              <div className="mt-5 flex flex-wrap gap-1.5 border-t border-slate-900/10 pt-4 dark:border-white/10">
                {/** @type {string[]} */ (tags).map((tag) => (
                  <span key={tag} className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 dark:bg-white/[0.06] dark:text-slate-300">{tag}</span>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section aria-labelledby="how" className="border-y border-slate-900/10 bg-slate-100 dark:border-white/10 dark:bg-slate-900/50">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="reveal grid items-center gap-8 lg:grid-cols-[1fr_28rem]">
            <div>
              <h2 id="how" className="max-w-2xl text-2xl font-bold leading-tight tracking-tight sm:text-3xl">{t('home.how')}</h2>
              <p className="mt-4 max-w-xl text-slate-600 dark:text-slate-400">{t('home.howIntro')}</p>
            </div>
            <div className="overflow-hidden rounded-2xl ring-1 ring-slate-900/10 dark:ring-white/10">
              <Photo name="mentor" alt="Mentors guiding learners through live coding sessions" className="aspect-[16/10] w-full object-cover" />
            </div>
          </div>
          <ol className="stagger mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s} className="flex gap-4">
                <span className="font-display grid size-9 shrink-0 place-items-center rounded-full bg-brand-700 text-base font-semibold text-white dark:bg-brand-300 dark:text-slate-950">{i + 1}</span>
                <p className="pt-1 font-medium leading-snug">{s}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {workshops?.length > 0 && (
        <Section id="workshops" title="Monthly 2-Hour Live Workshops" subtitle="Join a focused 2-hour session each month to build with modern AI and coding tools." link={{ to: '/workshops', label: 'View all workshops' }} className="pt-0 sm:pt-0">
          <div className="stagger grid gap-6 md:grid-cols-2">
            {workshops.map((/** @type {any} */ w) => (
              <Link key={w.id} to={lp('/workshops')} className="glass lift group grid overflow-hidden rounded-card sm:grid-cols-[200px_1fr]">
                <div className="relative overflow-hidden">
                  <Cover src={w.poster_url} title={w.title} className="h-full min-h-[160px] transition duration-500 group-hover:scale-[1.04]" />
                  {w.fee_label && <span className="absolute left-3 top-3 rounded-md bg-accent-500 px-2 py-0.5 text-xs font-bold text-slate-950">{w.fee_label}</span>}
                </div>
                <div className="flex flex-col justify-between p-5">
                  <div>
                    <p className="text-xs font-semibold text-brand-700 dark:text-brand-300">{w.event_date || 'Monthly'}{w.time_slot ? ` · ${w.time_slot}` : ''}</p>
                    <h3 className="mt-1.5 text-lg font-bold leading-snug transition-colors group-hover:text-brand-700 dark:group-hover:text-brand-300">{w.title}</h3>
                    {w.description && <p className="mt-2 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">{w.description}</p>}
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand-700 dark:text-brand-300">
                    Reserve seat <ArrowRight aria-hidden="true" className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </Section>
      )}

      {team.length > 0 && (
        <Section id="team" title={t('home.team')} link={{ to: '/about', label: t('home.meetTeam') }}>
          <TeamGrid members={team} />
        </Section>
      )}

      {stories.length > 0 && (
        <Section id="stories" title={t('home.stories')} className="pt-0 sm:pt-0">
          <div className="stagger grid gap-6 md:grid-cols-3">
            {stories.map((/** @type {any} */ s) => (
              <Card key={s.id} className="flex flex-col p-7">
                {s.rating && <Stars rating={s.rating} />}
                <blockquote className="font-display mt-4 flex-1 text-lg leading-snug text-slate-800 dark:text-slate-200">“{s.body}”</blockquote>
                <div className="mt-7 flex items-center gap-3">
                  {s.photo_url
                    ? <img src={s.photo_url} alt="" loading="lazy" className="size-10 rounded-full object-cover" />
                    : <span aria-hidden="true" className="font-display grid size-10 place-items-center rounded-full bg-brand-100 text-sm font-semibold text-brand-800">{s.name.split(/\s+/).map((/** @type {string} */ w) => w[0]).slice(0, 2).join('')}</span>}
                  <div>
                    <p className="text-sm font-medium">{s.name}</p>
                    {s.title && <p className="text-xs text-slate-500">{s.title}</p>}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </Section>
      )}

      {blogs.length > 0 && (
        <Section id="blog" title={t('home.fromBlog')} link={{ to: '/blog', label: t('home.allPosts') }} className="pt-0 sm:pt-0">
          <div className="stagger grid gap-6 md:grid-cols-3">
            {blogs.map((/** @type {any} */ b) => (
              <Link key={b.id} to={lp(`/blog/${b.slug}`)} className="glass lift group flex flex-col overflow-hidden rounded-card">
                <div className="overflow-hidden"><Cover src={b.cover_url} title={b.title} className="transition duration-500 group-hover:scale-[1.03]" /></div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-xs text-slate-500">{formatDate(b.published_at)}</p>
                  <p className="font-display mt-2 text-lg font-semibold leading-snug transition-colors group-hover:text-brand-700 dark:group-hover:text-brand-300">{b.title}</p>
                  {b.excerpt && <p className="mt-1.5 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">{b.excerpt}</p>}
                  <p className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-medium text-brand-700 dark:text-brand-300">
                    Read article <ArrowRight aria-hidden="true" className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                  </p>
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

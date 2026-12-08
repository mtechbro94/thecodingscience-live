import { useState } from 'react';
import { Link, useLoaderData } from 'react-router';
import { ArrowRight, ArrowUpRight, BadgeCheck, Briefcase, CalendarDays, Check, FolderGit2, Languages, Layers, Sparkle, Star, Video } from 'lucide-react';
import { newsletterSchema } from '@tcs/shared';
import { Alert, Badge, Button, Card, Stars } from '~/components/ui';
import { AiCore, Cover, CourseCard, Particles, TeamGrid, TrackCard } from '~/components/blocks';
import { nextStart } from '~/components/blocks/CourseCard.jsx';
import { trainerInitials } from '~/components/blocks/TeamGrid.jsx';
import { useApiForm } from '~/features/auth/useApiForm';
import { api } from '~/lib/api';
import { cn } from '~/lib/cn';
import { formatDate, formatINR } from '~/lib/format';
import { loadOr } from '~/lib/loaders';
import { useCountUp, usePointerParallax } from '~/lib/motion';
import { pageSeo } from '~/lib/seo';
import { useI18n } from '~/i18n';

const STATS_MIN_STUDENTS = 100;
/** Show the average rating only once enough reviews back it up. */
const RATING_MIN_REVIEWS = 10;
const PILLAR_ICONS = [Video, Layers, Briefcase];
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

/** @param {{ kicker?: string, title: string, subtitle?: string, link?: { to: string, label: string }, children: import('react').ReactNode, id: string }} props */
function Section({ kicker, title, subtitle, link, children, id }) {
  const { lp } = useI18n();
  return (
    <section aria-labelledby={id} className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
      <div className="reveal grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
        <div>
          {kicker && <Kicker>{kicker}</Kicker>}
          <h2 id={id} className={cn('max-w-3xl text-[clamp(2rem,4.4vw,3.6rem)] font-medium leading-[1.02] tracking-[-0.04em] text-balance', kicker && 'mt-5')}>{title}</h2>
          {subtitle && <p className="mt-5 max-w-xl text-slate-600 dark:text-slate-400">{subtitle}</p>}
        </div>
        {link && (
          <Link to={lp(link.to)} className="group inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-slate-900/12 px-4 py-2 text-sm font-medium transition-colors hover:border-slate-900/30 dark:border-white/12 dark:hover:border-brand-300/50 dark:hover:text-brand-300">
            {link.label}
            <ArrowUpRight aria-hidden="true" className="size-4 transition-transform duration-300 group-hover:rotate-45" />
          </Link>
        )}
      </div>
      <div className="mt-12">{children}</div>
    </section>
  );
}

/** @param {{ children: import('react').ReactNode, className?: string }} props */
function Kicker({ children, className }) {
  return (
    <p className={cn('font-display inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400', className)}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-brand-500 dark:bg-brand-300" />{children}
    </p>
  );
}

/** Animated number. @param {{ n: number }} props */
function Counter({ n }) {
  const { ref, value } = useCountUp(n);
  return <span ref={ref}>{value.toLocaleString('en-IN')}</span>;
}

/**
 * Where each floating course card sits in the hero on large screens: size, offset, tilt, parallax depth
 * and surface. Composed by hand so the cards overlap like an editorial layout, not a grid.
 */
const CARD_SLOTS = [
  { pos: 'lg:left-0 lg:top-10 lg:w-[19rem]', r: '-5deg', depth: 18, tone: 'lime', dur: '7s' },
  { pos: 'lg:left-[25%] lg:top-36 lg:w-[16.5rem]', r: '3deg', depth: 30, tone: 'glass', dur: '8.5s' },
  { pos: 'lg:right-[22%] lg:top-4 lg:w-[17.5rem]', r: '-2deg', depth: 24, tone: 'violet', dur: '7.8s' },
  { pos: 'lg:right-0 lg:top-44 lg:w-[15.5rem]', r: '5deg', depth: 36, tone: 'coral', dur: '9s' },
];
const TONES = {
  lime: 'bg-[#b7ff65] text-slate-950',
  violet: 'bg-[#c4b2ff] text-slate-950',
  coral: 'bg-[#ffb0a8] text-slate-950',
  glass: 'glass-dark text-white',
};

/** Featured courses as floating cards around the AI core. @param {{ courses: any[] }} props */
function FloatingCourses({ courses }) {
  const { t, lp } = useI18n();
  if (!courses.length) return null;
  return (
    <ul className="rise-late relative -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-6 pt-2 [scrollbar-width:none] lg:mx-0 lg:block lg:h-[28rem] lg:overflow-visible lg:p-0">
      {courses.slice(0, 4).map((c, i) => {
        const s = CARD_SLOTS[i];
        const solid = s.tone !== 'glass';
        return (
          <li
            key={c.id}
            className={cn('w-[78%] shrink-0 snap-start sm:w-[20rem] lg:absolute', s.pos)}
            style={{ transform: `translate3d(calc(var(--px, 0) * ${s.depth}px), calc(var(--py, 0) * ${s.depth * 0.6}px), 0)`, transition: 'transform 1s cubic-bezier(0.16,1,0.3,1)' }}
          >
            <div className="float-lg h-full" style={/** @type {any} */ ({ '--r': s.r, '--float-dur': s.dur, '--float-delay': `${i * -1.7}s` })}>
              <Link
                to={lp(`/courses/${c.slug}`)}
                className={cn(
                  'group flex h-full flex-col rounded-[26px] p-5 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.75)] transition-transform duration-500 ease-out hover:-translate-y-2 hover:rotate-[-1deg] sm:p-6',
                  TONES[/** @type {keyof typeof TONES} */ (s.tone)],
                )}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className={cn('rounded-full px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider', solid ? 'bg-black/10' : 'bg-white/10 text-slate-200')}>
                    {t(`level.${c.level}`)}
                  </span>
                  <span className={cn('tabular-nums text-xs', solid ? 'text-slate-950/60' : 'text-slate-400')}>0{i + 1}</span>
                </div>
                <h3 className="mt-8 text-[1.45rem] font-medium leading-[1.08] tracking-[-0.035em]">{c.title}</h3>
                {c.summary && <p className={cn('mt-3 line-clamp-2 text-sm leading-relaxed', solid ? 'text-slate-950/70' : 'text-slate-400')}>{c.summary}</p>}
                <div className="mt-auto flex items-center justify-between gap-3 pt-6">
                  <span className="font-display text-sm font-medium">{formatINR(c.price_paise)}</span>
                  <span className={cn('inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium transition-colors', solid ? 'bg-slate-950 text-white group-hover:bg-slate-800' : 'bg-brand-300 text-slate-950')}>
                    {t('home.explore')}<ArrowUpRight aria-hidden="true" className="size-3.5 transition-transform duration-300 group-hover:rotate-45" />
                  </span>
                </div>
              </Link>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** Interactive pathway switcher matching the 3 seeded programmes (AI Spark, AI Nexus, AI Venture). @param {{ tracks: any[] }} props */
function PathwayExplorer({ tracks }) {
  const { t, lp } = useI18n();
  const [selectedIdx, setSelectedIdx] = useState(0);
  if (!tracks.length) return null;
  const active = tracks[selectedIdx] ?? tracks[0];
  const outcomes = Array.isArray(active.outcomes) && active.outcomes.length
    ? active.outcomes.slice(0, 4)
    : ['Live mentor-led weekly classes', 'Recorded revision sessions', 'Hands-on weekly projects & labs', 'Verified completion certificate'];

  return (
    <section aria-labelledby="pathway-explorer" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
      <div className="reveal grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
        <div>
          <Kicker>Learning pathways</Kicker>
          <h2 id="pathway-explorer" className="mt-5 max-w-3xl text-[clamp(2rem,4.4vw,3.6rem)] font-medium leading-[1.02] tracking-[-0.04em] text-balance">{t('home.tracks')}</h2>
          <p className="mt-5 max-w-xl text-slate-600 dark:text-slate-400">{t('home.tracksIntro')}</p>
        </div>
        <Link to={lp('/programs')} className="group inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-slate-900/12 px-4 py-2 text-sm font-medium transition-colors hover:border-slate-900/30 dark:border-white/12 dark:hover:border-brand-300/50 dark:hover:text-brand-300">
          {t('home.allPrograms')}
          <ArrowUpRight aria-hidden="true" className="size-4 transition-transform duration-300 group-hover:rotate-45" />
        </Link>
      </div>

      <div className="reveal mt-12 grid gap-4 lg:grid-cols-[22rem_1fr]">
        <div role="tablist" aria-label={t('home.tracks')} className="flex flex-col gap-2">
          {tracks.map((tr, idx) => {
            const isSelected = idx === selectedIdx;
            return (
              <button
                key={tr.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedIdx(idx)}
                className={cn(
                  'group relative flex w-full items-center justify-between gap-3 overflow-hidden rounded-2xl border p-5 text-left transition-all duration-500',
                  isSelected
                    ? 'border-transparent bg-slate-950 text-white dark:bg-brand-300 dark:text-slate-950'
                    : 'border-slate-900/10 hover:border-slate-900/25 dark:border-white/10 dark:hover:border-white/25',
                )}
              >
                <span className="flex items-center gap-4">
                  <span className={cn('font-display tabular-nums text-sm', isSelected ? 'opacity-60' : 'text-slate-400')}>0{idx + 1}</span>
                  <span>
                    <span className="font-display block text-lg font-medium tracking-[-0.02em]">{tr.name}</span>
                    <span className={cn('mt-0.5 block text-xs', isSelected ? 'opacity-70' : 'text-slate-500 dark:text-slate-400')}>
                      {t('common.courseCount', { count: Number(tr.course_count || 0) })}{tr.duration ? ` · ${tr.duration}` : ''}
                    </span>
                  </span>
                </span>
                <ArrowRight aria-hidden="true" className={cn('size-4 shrink-0 transition-all duration-500', isSelected ? 'translate-x-0 opacity-100' : '-translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-60')} />
              </button>
            );
          })}
        </div>

        <div role="tabpanel" className="glass relative flex flex-col justify-between overflow-hidden rounded-[28px] p-6 sm:p-10">
          <div aria-hidden="true" className="absolute -right-20 -top-20 size-72 rounded-full bg-brand-300/15 blur-3xl" />
          <div key={active.id} className="page-in relative">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                {active.badge && <Badge>{active.badge}</Badge>}
                <h3 className="mt-4 text-3xl font-medium tracking-[-0.04em] sm:text-5xl">{active.name}</h3>
              </div>
              <div className="tabular-nums flex items-baseline gap-2">
                <span className="font-display text-3xl font-medium tracking-tight">{formatINR(active.price_paise)}</span>
                {active.original_price_paise > active.price_paise && (
                  <s className="text-sm text-slate-500">{formatINR(active.original_price_paise)}</s>
                )}
              </div>
            </div>
            {active.summary && <p className="mt-5 max-w-2xl text-slate-600 dark:text-slate-300">{active.summary}</p>}

            <ul className="mt-8 grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {outcomes.map((/** @type {string} */ item) => (
                <li key={item} className="flex items-start gap-3 border-t border-slate-900/[0.08] pt-4 text-sm text-slate-700 dark:border-white/[0.08] dark:text-slate-300">
                  <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-600 dark:text-brand-300" strokeWidth={2.5} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative mt-10 flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">{t('track.oneEnrollment')}</p>
            <Button to={lp(`/career-tracks/${active.slug}`)}>
              View pathway curriculum
              <ArrowRight aria-hidden="true" className="size-4" />
            </Button>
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
    <section className="reveal mx-auto max-w-7xl px-4 pb-24 sm:px-6">
      <div className="grain relative isolate overflow-hidden rounded-[32px] bg-slate-950 px-6 py-14 text-white ring-1 ring-white/10 sm:px-14 sm:py-16">
        <div aria-hidden="true" className="drift absolute -left-20 -top-28 -z-10 size-96 rounded-full bg-violet-soft/25 blur-3xl" />
        <div aria-hidden="true" className="drift absolute -bottom-32 right-0 -z-10 size-96 rounded-full bg-brand-300/20 blur-3xl [--drift-dur:22s]" />
        <div className="grid items-end gap-10 lg:grid-cols-[1fr_440px]">
          <div>
            <Kicker className="text-slate-400">Monthly cohort digest</Kicker>
            <h2 className="mt-5 max-w-xl text-[clamp(1.9rem,4vw,3.2rem)] font-medium leading-[1.04] tracking-[-0.04em]">{t('home.newsTitle')}</h2>
            <p className="mt-4 max-w-xl text-slate-400">{t('home.newsBody')}</p>
          </div>
          <div>
            {done ? <Alert tone="success">{done}</Alert> : (
              <form onSubmit={onSubmit} noValidate className="glass-dark flex flex-col gap-2 rounded-[22px] p-2 sm:flex-row sm:rounded-full">
                <label htmlFor="nl-email" className="sr-only">{t('home.emailLabel')}</label>
                <input id="nl-email" type="email" placeholder="you@example.com" autoComplete="email" {...form.register('email')}
                  className="h-12 flex-1 rounded-full border-0 bg-transparent px-4 text-sm text-white placeholder:text-slate-500 focus:shadow-none" aria-invalid={fieldError('email') ? true : undefined} />
                <button disabled={submitting} className="btn-glow h-12 shrink-0 rounded-full bg-brand-300 px-6 text-sm font-medium text-slate-950 transition hover:bg-brand-200 disabled:opacity-50">{t('home.subscribe')}</button>
              </form>
            )}
            {(fieldError('email') || formError) && <p className="mt-3 px-2 text-sm text-coral">{fieldError('email') || formError}</p>}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const { courses, tracks, team, stories, blogs, stats } = useLoaderData();
  const { t, lp, locale } = useI18n();
  const heroRef = usePointerParallax();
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
  const heroStats = /** @type {[string, number][]} */ ([
    [t('home.stats.courses'), Number(stats?.courses ?? 0)],
    ...(stats?.students >= STATS_MIN_STUDENTS ? [[t('home.stats.students'), Number(stats.students)]] : []),
    [t('home.stats.mentors'), Math.max(team.length, Number(stats?.trainers ?? 0))],
  ]).filter(([, n]) => n > 0);
  const faces = /** @type {any[]} */ (team).slice(0, 4);
  const marquee = [...trust.map(([, label]) => /** @type {string} */ (label)), .../** @type {any[]} */ (tracks).map((tr) => tr.name)];

  return (
    <>
      <section ref={/** @type {any} */ (heroRef)} className="grain relative isolate -mt-[4.25rem] overflow-hidden bg-slate-950 pt-[4.25rem] text-white">
        <div aria-hidden="true" className="drift absolute -left-40 top-10 -z-10 size-[36rem] rounded-full bg-violet-soft/20 blur-[120px]" />
        <div aria-hidden="true" className="drift absolute right-[-10%] top-[20%] -z-10 size-[40rem] rounded-full bg-brand-300/[0.13] blur-[120px] [--drift-dur:24s]" />
        <div aria-hidden="true" className="drift absolute bottom-[-20%] left-[30%] -z-10 size-[30rem] rounded-full bg-cyan-neon/[0.12] blur-[120px] [--drift-dur:30s]" />
        <div aria-hidden="true" className="bg-grid-dark absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_60%_40%,black_10%,transparent_70%)]" />
        <Particles className="-z-10" />

        <AiCore className="absolute left-1/2 top-[25rem] -z-10 w-[min(92vw,26rem)] -translate-x-1/2 opacity-90 sm:top-[22rem] lg:left-auto lg:right-[12%] lg:top-[17rem] lg:w-[min(40vw,36rem)] lg:translate-x-0" />

        <div className="mx-auto max-w-7xl px-4 pb-10 pt-14 sm:px-6 sm:pt-20 lg:pt-24">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="rise lg:col-span-7">
              <p className="inline-flex items-center gap-2.5 rounded-full border border-white/12 bg-white/[0.05] py-1.5 pl-2 pr-3.5 text-xs font-medium text-slate-300 backdrop-blur-md">
                <span aria-hidden="true" className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand-300 opacity-75 motion-reduce:hidden" />
                  <span className="relative inline-flex size-2 rounded-full bg-brand-300" />
                </span>
                {t('home.badge')}
              </p>
              <h1 className="mt-8 whitespace-pre-line text-[clamp(3.4rem,7.6vw,8rem)] font-medium leading-[0.9] tracking-[-0.06em]">
                {t('home.title')}
              </h1>
              {heroStats.length > 0 && (
                <div className="mt-12 hidden flex-wrap items-center gap-8 lg:flex">
                  {faces.length > 0 && (
                    <div className="flex items-center gap-3">
                      <div className="flex -space-x-3">
                        {faces.map((m) => m.photo_url
                          ? <img key={m.id} src={m.photo_url} alt="" loading="lazy" className="size-11 rounded-full object-cover object-top ring-2 ring-slate-950" />
                          : <span key={m.id} aria-hidden="true" className="font-display grid size-11 place-items-center rounded-full bg-slate-800 text-xs ring-2 ring-slate-950">{trainerInitials(m.name)}</span>)}
                      </div>
                      <span className="max-w-[7rem] text-xs leading-snug text-slate-400">{t('home.mentorsLabel')}</span>
                    </div>
                  )}
                  <dl className="tabular-nums flex gap-8 border-l border-white/10 pl-8">
                    {heroStats.map(([label, n]) => (
                      <div key={label}>
                        <dd className="font-display text-4xl font-medium tracking-[-0.04em]"><Counter n={n} /></dd>
                        <dt className="mt-1 text-xs uppercase tracking-[0.16em] text-slate-500">{label}</dt>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
            </div>

            <div className="rise flex flex-col gap-7 pt-[19rem] sm:pt-[21rem] lg:col-span-4 lg:col-start-9 lg:pt-6">
              <p className="max-w-sm text-[1.05rem] leading-relaxed text-slate-300">{t('home.intro')}</p>
              <div className="flex flex-wrap items-center gap-3">
                <Button to={lp('/courses')} size="lg">{t('home.browse')}<ArrowUpRight aria-hidden="true" className="size-4" /></Button>
                <Button to={lp('/programs')} size="lg" variant="outlineLight">{t('home.seeTracks')}</Button>
              </div>
              {next && (
                <Link to={lp(`/courses/${next.c.slug}`)} className="glass-dark group flex items-center gap-4 rounded-2xl p-3 pr-4 transition-colors hover:bg-white/[0.1]">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-coral/15 text-coral"><CalendarDays aria-hidden="true" className="size-5" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[11px] font-medium uppercase tracking-[0.16em] text-slate-400">{t('home.nextBatch')} · {t('home.starts', { date: fmtDate(next.at) })}</span>
                    <span className="mt-0.5 block truncate text-sm font-medium">{next.c.title}</span>
                    {next.c.seats_left > 0 && next.c.seats_left <= 10 && <span className="block text-xs text-amber-300">{t('course.seatsLeft', { count: next.c.seats_left })}</span>}
                  </span>
                  <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5" />
                </Link>
              )}
              {heroStats.length > 0 && (
                <dl className="tabular-nums flex gap-8 lg:hidden">
                  {heroStats.map(([label, n]) => (
                    <div key={label}>
                      <dd className="font-display text-3xl font-medium tracking-[-0.04em]"><Counter n={n} /></dd>
                      <dt className="mt-1 text-xs uppercase tracking-[0.16em] text-slate-500">{label}</dt>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </div>

          {courses.length > 0 && (
            <div className="mt-14 lg:mt-6">
              <Kicker className="mb-5 text-slate-500 lg:hidden">{t('home.featuredNow')}</Kicker>
              <FloatingCourses courses={courses} />
            </div>
          )}
        </div>

        <div className="relative border-y border-white/10 bg-white/[0.02] py-4">
          <div className="flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
            {[0, 1].map((copy) => (
              <ul key={copy} aria-hidden={copy === 1 ? true : undefined} className="marquee flex shrink-0 items-center gap-10 pr-10 text-sm text-slate-400">
                {marquee.map((label) => (
                  <li key={label} className="flex items-center gap-10 whitespace-nowrap">
                    {label}<Sparkle aria-hidden="true" className="size-3.5 text-brand-300" />
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </section>

      <PathwayExplorer tracks={tracks} />

      <section aria-labelledby="pillars" className="mx-auto max-w-7xl px-4 sm:px-6">
        <h2 id="pillars" className="sr-only">{t('home.why')}</h2>
        <div className="stagger grid gap-4 md:grid-cols-12">
          {PILLARS.map((p, i) => {
            const Icon = PILLAR_ICONS[i] ?? Video;
            return (
              <div key={p.title} className={cn('relative overflow-hidden rounded-[28px] p-7 sm:p-9', i === 0 ? 'bg-slate-950 text-white md:col-span-5 md:row-span-2 dark:bg-white/[0.03] dark:ring-1 dark:ring-white/10' : 'glass md:col-span-7')}>
                {i === 0 && <div aria-hidden="true" className="absolute -bottom-24 -right-16 size-72 rounded-full bg-brand-300/20 blur-3xl" />}
                <div className="relative flex items-center justify-between">
                  <span className={cn('grid size-11 place-items-center rounded-full', i === 0 ? 'bg-brand-300 text-slate-950' : 'bg-slate-900/[0.05] dark:bg-white/[0.07]')}>
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <span className="font-display tabular-nums text-sm text-slate-400">0{i + 1}</span>
                </div>
                <h3 className={cn('relative font-medium tracking-[-0.035em]', i === 0 ? 'mt-24 text-3xl sm:text-4xl' : 'mt-8 text-2xl')}>{p.title}</h3>
                <p className={cn('relative mt-3 max-w-md leading-relaxed', i === 0 ? 'text-slate-400' : 'text-sm text-slate-600 dark:text-slate-400')}>{p.body}</p>
              </div>
            );
          })}
        </div>
      </section>

      {courses.length > 0 && (
        <Section id="featured" kicker="Live cohorts" title={t('home.featured')} link={{ to: '/courses', label: t('home.allCourses') }}>
          <div className="stagger grid gap-6 sm:grid-cols-2 lg:grid-cols-12">
            {courses.map((/** @type {any} */ c, i) => (
              <div key={c.id} className={cn('flex', ['lg:col-span-7', 'lg:col-span-5 lg:mt-20', 'lg:col-span-5 lg:-mt-20', 'lg:col-span-7'][i % 4])}>
                <div className="w-full"><CourseCard course={c} /></div>
              </div>
            ))}
          </div>
        </Section>
      )}

      <section aria-labelledby="ai" className="grain relative isolate overflow-hidden bg-slate-950 text-white">
        <div aria-hidden="true" className="drift absolute -left-32 top-0 -z-10 size-[30rem] rounded-full bg-cyan-neon/[0.12] blur-[110px]" />
        <div aria-hidden="true" className="bg-grid-dark absolute inset-0 -z-10 opacity-60" />
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-24 sm:px-6 sm:py-32 lg:grid-cols-[1fr_28rem]">
          <div className="reveal">
            <Kicker className="text-slate-400">Curriculum architecture</Kicker>
            <h2 id="ai" className="mt-6 max-w-3xl text-[clamp(2.2rem,5vw,4.4rem)] font-medium leading-[1] tracking-[-0.045em] text-balance">{t('home.aiTitle')}</h2>
            <p className="mt-6 max-w-xl leading-relaxed text-slate-400">{t('home.aiBody')}</p>
            <Button to={lp('/courses')} size="lg" className="mt-10">{t('home.aiCta')}<ArrowUpRight aria-hidden="true" className="size-4" /></Button>
          </div>
          <div aria-hidden="true" className="reveal relative mx-auto aspect-square w-full max-w-[24rem]">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="spin-slow absolute rounded-full border border-white/10" style={{ inset: `${i * 12}%`, animationDuration: `${30 + i * 14}s`, animationDirection: i % 2 ? 'reverse' : 'normal', borderStyle: i % 2 ? 'dashed' : 'solid' }}>
                <span className="absolute -top-1 left-1/2 size-2 -translate-x-1/2 rounded-full" style={{ background: ['#b7ff65', '#21e6d0', '#a78bfa', '#ff8c82'][i], boxShadow: `0 0 18px ${['#b7ff65', '#21e6d0', '#a78bfa', '#ff8c82'][i]}` }} />
              </div>
            ))}
            <div className="absolute inset-[38%] rounded-full bg-[radial-gradient(circle_at_35%_30%,#fff,#9ca3af_20%,#18181b_65%,#050505)] shadow-[0_0_80px_rgba(33,230,208,0.35)]" />
          </div>
        </div>
      </section>

      {tracks.length > 0 && (
        <Section id="tracks" kicker="Compare pathways" title={t('home.tracks')} subtitle={t('home.tracksIntro')} link={{ to: '/programs', label: t('home.allPrograms') }}>
          <div className="stagger grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {tracks.map((/** @type {any} */ tr, i) => <div key={tr.id} className={cn(i === 1 && 'lg:translate-y-12')}><TrackCard track={tr} /></div>)}
          </div>
        </Section>
      )}

      <section aria-labelledby="how" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
        <div className="reveal grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-end">
          <div>
            <Kicker>How cohorts work</Kicker>
            <h2 id="how" className="mt-5 max-w-3xl text-[clamp(2rem,4.4vw,3.6rem)] font-medium leading-[1.02] tracking-[-0.04em]">{t('home.how')}</h2>
          </div>
          <p className="text-slate-600 dark:text-slate-400">{t('home.howIntro')}</p>
        </div>
        <ol className="stagger mt-14 grid border-t border-slate-900/10 sm:grid-cols-2 lg:grid-cols-4 dark:border-white/10">
          {STEPS.map((s, i) => (
            <li key={s} className="group relative border-b border-slate-900/10 py-8 pr-6 sm:[&:nth-child(odd)]:border-r lg:border-b-0 lg:border-r lg:px-6 lg:first:pl-0 lg:last:border-r-0 dark:border-white/10">
              <span className="font-display block text-6xl font-medium tracking-[-0.06em] text-slate-900/10 transition-colors duration-500 group-hover:text-brand-600 dark:text-white/10 dark:group-hover:text-brand-300">0{i + 1}</span>
              <p className="mt-6 max-w-[16rem] font-medium leading-snug">{s}</p>
            </li>
          ))}
        </ol>
      </section>

      {team.length > 0 && (
        <Section id="team" kicker="Faculty & mentors" title={t('home.team')} link={{ to: '/about', label: t('home.meetTeam') }}>
          <TeamGrid members={team} />
        </Section>
      )}

      {stories.length > 0 && (
        <Section id="stories" kicker="Student outcomes" title={t('home.stories')}>
          <div className="stagger grid gap-6 md:grid-cols-3">
            {stories.map((/** @type {any} */ s, i) => (
              <Card key={s.id} className={cn('flex flex-col p-7', i === 1 && 'md:translate-y-10')}>
                {s.rating && <Stars rating={s.rating} />}
                <blockquote className="font-display mt-5 flex-1 text-lg leading-snug tracking-[-0.02em] text-slate-800 dark:text-slate-200">“{s.body}”</blockquote>
                <div className="mt-8 flex items-center gap-3">
                  {s.photo_url
                    ? <img src={s.photo_url} alt="" loading="lazy" className="size-10 rounded-full object-cover" />
                    : <span aria-hidden="true" className="font-display grid size-10 place-items-center rounded-full bg-brand-300 text-sm font-medium text-slate-950">{s.name.split(/\s+/).map((/** @type {string} */ w) => w[0]).slice(0, 2).join('')}</span>}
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
        <Section id="blog" kicker="Engineering & study notes" title={t('home.fromBlog')} link={{ to: '/blog', label: t('home.allPosts') }}>
          <div className="stagger grid gap-6 md:grid-cols-3">
            {blogs.map((/** @type {any} */ b) => (
              <Link key={b.id} to={lp(`/blog/${b.slug}`)} className="glass lift group flex flex-col overflow-hidden rounded-card p-2">
                <div className="overflow-hidden rounded-[16px]"><Cover src={b.cover_url} title={b.title} className="transition duration-700 group-hover:scale-[1.05]" /></div>
                <div className="flex flex-1 flex-col px-3 pb-3 pt-4">
                  <p className="text-xs text-slate-500">{formatDate(b.published_at)}</p>
                  <p className="font-display mt-2 text-lg font-medium leading-snug tracking-[-0.02em] transition-colors group-hover:text-brand-700 dark:group-hover:text-brand-300">{b.title}</p>
                  {b.excerpt && <p className="mt-1.5 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">{b.excerpt}</p>}
                  <p className="mt-auto inline-flex items-center gap-1 pt-4 text-xs font-medium text-brand-700 dark:text-brand-300">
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

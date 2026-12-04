import { useState } from 'react';
import { Link, useLoaderData } from 'react-router';
import { ArrowRight, BadgeCheck, Briefcase, CalendarDays, Check, FolderGit2, Languages, Layers, Sparkles, Star, Video } from 'lucide-react';
import { newsletterSchema } from '@tcs/shared';
import { Alert, Badge, Button, Card, Stars } from '~/components/ui';
import { Cover, CourseCard, Photo, TeamGrid, TrackCard } from '~/components/blocks';
import { nextStart } from '~/components/blocks/CourseCard.jsx';
import { POST_COVERS } from '~/components/blocks/Cover.jsx';
import { useApiForm } from '~/features/auth/useApiForm';
import { api } from '~/lib/api';
import { cn } from '~/lib/cn';
import { formatDate, formatINR } from '~/lib/format';
import { loadOr } from '~/lib/loaders';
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
    <section aria-labelledby={id} className="reveal mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          {kicker && <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-600 dark:text-brand-400">{kicker}</p>}
          <h2 id={id} className={cn('text-2xl font-extrabold tracking-tight sm:text-3xl', kicker && 'mt-2')}>{title}</h2>
          {subtitle && <p className="mt-2 max-w-2xl text-slate-600 dark:text-slate-400">{subtitle}</p>}
        </div>
        {link && (
          <Link to={lp(link.to)} className="group inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-brand-600 transition-colors hover:text-brand-700 dark:text-brand-300 dark:hover:text-brand-200">
            {link.label}
            <ArrowRight aria-hidden="true" className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" />
          </Link>
        )}
      </div>
      <div className="mt-8">{children}</div>
    </section>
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
    <section aria-labelledby="pathway-explorer" className="border-b border-slate-200/80 bg-white dark:border-slate-800/80 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-600 dark:text-brand-400">Learning pathways</p>
            <h2 id="pathway-explorer" className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">{t('home.tracks')}</h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base dark:text-slate-400">{t('home.tracksIntro')}</p>
          </div>
          <Link to={lp('/programs')} className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-brand-600 dark:text-brand-300">
            {t('home.allPrograms')}
            <ArrowRight aria-hidden="true" className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[320px_1fr]">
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
                    'flex w-full items-start justify-between gap-3 rounded-xl p-4 text-left transition-all duration-150',
                    isSelected
                      ? 'bg-brand-600 text-white shadow-sm ring-1 ring-brand-700/20'
                      : 'bg-slate-50 text-slate-800 ring-1 ring-slate-200/80 hover:bg-slate-100/80 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-800 dark:hover:bg-slate-800/80',
                  )}
                >
                  <div>
                    <p className="font-bold tracking-tight">{tr.name}</p>
                    <p className={cn('mt-0.5 text-xs', isSelected ? 'text-brand-100' : 'text-slate-500 dark:text-slate-400')}>
                      {t('common.courseCount', { count: Number(tr.course_count || 0) })}{tr.duration ? ` · ${tr.duration}` : ''}
                    </p>
                  </div>
                  {tr.badge && (
                    <span className={cn(
                      'shrink-0 rounded-md px-2 py-0.5 text-[11px] font-semibold',
                      isSelected ? 'bg-white/15 text-white' : 'bg-white text-slate-700 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700',
                    )}>
                      {tr.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div role="tabpanel" className="bg-grid-light relative flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-slate-50/70 p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900/70">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <h3 className="text-xl font-extrabold tracking-tight sm:text-2xl">{active.name}</h3>
                  {active.badge && <Badge>{active.badge}</Badge>}
                </div>
                <div className="tabular-nums flex items-baseline gap-2">
                  <span className="text-2xl font-extrabold text-slate-900 dark:text-white">{formatINR(active.price_paise)}</span>
                  {active.original_price_paise > active.price_paise && (
                    <s className="text-sm text-slate-500">{formatINR(active.original_price_paise)}</s>
                  )}
                </div>
              </div>
              {active.summary && <p className="mt-3 max-w-2xl text-slate-600 dark:text-slate-300">{active.summary}</p>}

              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {outcomes.map((/** @type {string} */ item) => (
                  <li key={item} className="flex items-start gap-2.5 rounded-xl bg-white p-3 text-sm text-slate-700 ring-1 ring-slate-200/80 dark:bg-slate-950/60 dark:text-slate-300 dark:ring-slate-800">
                    <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400" strokeWidth={2.5} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200/80 pt-5 dark:border-slate-800">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t('track.oneEnrollment')}
              </p>
              <div className="flex flex-wrap gap-2.5">
                <Button to={lp(`/career-tracks/${active.slug}`)} size="md">
                  View pathway curriculum
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Button>
              </div>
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
    <section className="reveal mx-auto max-w-7xl px-4 pb-20 sm:px-6">
      <div className="bg-grid-dark relative overflow-hidden rounded-2xl border border-brand-800/40 bg-brand-950 px-6 py-10 text-white shadow-xl sm:px-10 sm:py-12">
        <div className="grid items-center gap-8 lg:grid-cols-[1fr_420px]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-300">Monthly cohort digest</p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">{t('home.newsTitle')}</h2>
            <p className="mt-2 max-w-xl text-sm text-slate-300 sm:text-base">{t('home.newsBody')}</p>
          </div>
          <div>
            {done ? <Alert tone="success">{done}</Alert> : (
              <form onSubmit={onSubmit} noValidate className="flex flex-col gap-2.5 sm:flex-row">
                <label htmlFor="nl-email" className="sr-only">{t('home.emailLabel')}</label>
                <input id="nl-email" type="email" placeholder="you@example.com" autoComplete="email" {...form.register('email')}
                  className="h-12 flex-1 rounded-xl border border-white/15 bg-white/10 px-4 text-sm text-white placeholder:text-slate-400 backdrop-blur-sm focus:bg-white/15" aria-invalid={fieldError('email') ? true : undefined} />
                <button disabled={submitting} className="h-12 shrink-0 rounded-xl bg-white px-6 text-sm font-semibold text-slate-950 transition hover:bg-brand-50 disabled:opacity-50">{t('home.subscribe')}</button>
              </form>
            )}
            {(fieldError('email') || formError) && <p className="mt-2 text-sm text-amber-300">{fieldError('email') || formError}</p>}
          </div>
        </div>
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
      <section className="relative isolate overflow-hidden bg-slate-950 text-white">
        <img src="/images/hero-tech.jpg" alt="" fetchPriority="high" decoding="async" className="settle absolute inset-0 -z-20 size-full object-cover object-right opacity-85" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-slate-950/95 via-slate-950/75 to-slate-950/20" />
        <div aria-hidden="true" className="bg-grid-dark absolute inset-0 -z-10 opacity-60 [mask-image:radial-gradient(ellipse_at_top_left,black_30%,transparent_75%)]" />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[1fr_380px]">
          <div className="rise">
            <p className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.08] px-3.5 py-1.5 text-xs font-semibold tracking-wide text-brand-100 backdrop-blur-md sm:text-sm">
              <span aria-hidden="true" className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent-400 opacity-75 motion-reduce:hidden" />
                <span className="relative inline-flex size-2 rounded-full bg-accent-500" />
              </span>
              {t('home.badge')}
            </p>
            <h1 className="mt-6 max-w-3xl text-4xl font-extrabold leading-[1.06] tracking-[-0.025em] text-balance sm:text-5xl lg:text-[3.5rem]">{t('home.title')}</h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">{t('home.intro')}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Button to={lp('/courses')} size="lg" variant="light">{t('home.browse')}<ArrowRight aria-hidden="true" className="size-4" /></Button>
              <Button to={lp('/programs')} size="lg" variant="outlineLight">{t('home.seeTracks')}</Button>
            </div>
            <ul className="mt-10 flex max-w-3xl flex-wrap gap-x-7 gap-y-3 border-t border-white/10 pt-7 text-sm text-slate-300">
              {trust.map(([Icon, label]) => {
                const I = /** @type {import('lucide-react').LucideIcon} */ (Icon);
                return <li key={/** @type {string} */ (label)} className="flex items-center gap-2"><I aria-hidden="true" className="size-4 shrink-0 text-brand-300" />{/** @type {string} */ (label)}</li>;
              })}
            </ul>
            {stats && stats.students >= STATS_MIN_STUDENTS && (
              <dl className="tabular-nums mt-8 flex flex-wrap gap-10 border-t border-white/10 pt-7">
                {[[t('home.stats.courses'), stats.courses], [t('home.stats.students'), stats.students], [t('home.stats.trainers'), stats.trainers]].filter(([, n]) => Number(n) > 0).map(([label, n]) => (
                  <div key={label}><dt className="text-xs font-medium uppercase tracking-wider text-slate-400">{label}</dt><dd className="mt-1 text-3xl font-extrabold text-white">{Number(n).toLocaleString('en-IN')}</dd></div>
                ))}
              </dl>
            )}
          </div>

          <div className="rise-late rounded-2xl border border-white/15 bg-slate-900/80 p-5 shadow-2xl backdrop-blur-md">
            {next ? (
              <Link to={lp(`/courses/${next.c.slug}`)} className="group block rounded-xl border border-white/10 bg-white/[0.04] p-4 transition hover:bg-white/[0.08]">
                <div className="flex items-center justify-between gap-2">
                  <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-accent-400">
                    <CalendarDays aria-hidden="true" className="size-3.5" />{t('home.nextBatch')}
                  </p>
                  <span className="rounded-md bg-white/10 px-2 py-0.5 text-[11px] font-medium text-slate-200">{t(`course.mode_${next.c.mode ?? 'online'}`)}</span>
                </div>
                <p className="mt-3 text-lg font-bold leading-snug text-white">{next.c.title}</p>
                <p className="mt-1 text-sm text-slate-300">{t('home.starts', { date: fmtDate(next.at) })}</p>
                {next.c.seats_left > 0 && next.c.seats_left <= 10 && (
                  <p className="mt-1.5 text-xs font-semibold text-amber-300">{t('course.seatsLeft', { count: next.c.seats_left })}</p>
                )}
                <p className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-300 group-hover:gap-2">
                  {t('home.viewCourse')}<ArrowRight aria-hidden="true" className="size-4 transition-all" />
                </p>
              </Link>
            ) : (
              <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-brand-300">
                  <Sparkles aria-hidden="true" className="size-3.5" />Structured curriculum
                </p>
                <p className="mt-2 text-lg font-bold text-white">From Schooling to AI Venture</p>
                <p className="mt-1 text-sm text-slate-300">Live mentor-led cohorts structured across Beginner, Intermediate, and Advanced levels.</p>
              </div>
            )}

            {tracks.length > 0 && (
              <div className="mt-4 space-y-2 border-t border-white/10 pt-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">Three AI stages</p>
                {tracks.map((/** @type {any} */ tr, idx) => (
                  <Link key={tr.id} to={lp(`/career-tracks/${tr.slug}`)} className="group flex items-center justify-between rounded-lg px-2.5 py-2 text-sm transition hover:bg-white/[0.06]">
                    <span className="flex items-center gap-2.5 font-medium text-slate-200 group-hover:text-white">
                      <span className="tabular-nums text-xs font-semibold text-brand-300">0{idx + 1}</span>
                      {tr.name}
                    </span>
                    <span className="text-xs text-slate-400 group-hover:text-slate-200">{tr.badge || tr.duration}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <PathwayExplorer tracks={tracks} />

      <section aria-labelledby="pillars" className="reveal mx-auto max-w-7xl px-4 pt-14 sm:px-6 sm:pt-16">
        <h2 id="pillars" className="sr-only">{t('home.why')}</h2>
        <div className="grid divide-y divide-slate-200/80 overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] md:grid-cols-3 md:divide-x md:divide-y-0 dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900/70">
          {PILLARS.map((p, i) => {
            const Icon = PILLAR_ICONS[i] ?? Video;
            return (
              <div key={p.title} className="p-6 sm:p-7">
                <div className="flex items-center justify-between">
                  <span className="grid size-10 place-items-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-brand-600/10 dark:bg-brand-900/40 dark:text-brand-300 dark:ring-brand-400/20">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <span className="tabular-nums text-xs font-semibold text-slate-400">0{i + 1}</span>
                </div>
                <h3 className="mt-5 text-lg font-bold tracking-tight">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{p.body}</p>
              </div>
            );
          })}
        </div>
      </section>

      {courses.length > 0 && (
        <Section id="featured" kicker="Live cohorts" title={t('home.featured')} link={{ to: '/courses', label: t('home.allCourses') }}>
          <div className={`grid gap-6 ${cols(courses.length)}`}>{courses.map((/** @type {any} */ c) => <CourseCard key={c.id} course={c} />)}</div>
        </Section>
      )}

      <section aria-labelledby="ai" className="relative isolate overflow-hidden bg-slate-950 text-white">
        <Photo name="ai-circuit" className="absolute inset-0 -z-20 size-full opacity-45" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-slate-950 via-slate-950/90 to-slate-950/40" />
        <div aria-hidden="true" className="bg-grid-dark absolute inset-0 -z-10 opacity-70" />
        <div className="reveal mx-auto flex max-w-7xl flex-col justify-between gap-8 px-4 py-16 sm:px-6 sm:py-20 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-300">Curriculum architecture</p>
            <h2 id="ai" className="mt-2 max-w-xl text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">{t('home.aiTitle')}</h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">{t('home.aiBody')}</p>
          </div>
          <Button to={lp('/courses')} size="lg" variant="light" className="shrink-0">{t('home.aiCta')}<ArrowRight aria-hidden="true" className="size-4" /></Button>
        </div>
      </section>

      {tracks.length > 0 && (
        <Section id="tracks" kicker="Compare pathways" title={t('home.tracks')} subtitle={t('home.tracksIntro')} link={{ to: '/programs', label: t('home.allPrograms') }}>
          <div className={`grid gap-6 ${cols(tracks.length)}`}>{tracks.map((/** @type {any} */ tr) => <TrackCard key={tr.id} track={tr} />)}</div>
        </Section>
      )}

      <section aria-labelledby="how" className="border-y border-slate-200/80 bg-white py-16 sm:py-20 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="reveal mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid items-center gap-10 lg:grid-cols-[1fr_440px]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-600 dark:text-brand-400">How cohorts work</p>
              <h2 id="how" className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">{t('home.how')}</h2>
              <p className="mt-3 max-w-2xl text-base text-slate-600 sm:text-lg dark:text-slate-400">{t('home.howIntro')}</p>
            </div>
            <Photo name="mentor" sizes="(min-width: 1024px) 440px, 100vw" className="aspect-[16/10] w-full rounded-2xl shadow-md ring-1 ring-slate-200/80 dark:ring-slate-800" />
          </div>
          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s} className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-950/60">
                <span className="tabular-nums inline-flex size-8 items-center justify-center rounded-lg bg-brand-600 text-xs font-bold text-white">0{i + 1}</span>
                <p className="mt-4 text-sm font-semibold leading-snug text-slate-900 dark:text-slate-100">{s}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {team.length > 0 && (
        <Section id="team" kicker="Faculty & mentors" title={t('home.team')} link={{ to: '/about', label: t('home.meetTeam') }}>
          <TeamGrid members={team} />
        </Section>
      )}

      {stories.length > 0 && (
        <Section id="stories" kicker="Student outcomes" title={t('home.stories')}>
          <div className="grid gap-6 md:grid-cols-3">
            {stories.map((/** @type {any} */ s) => (
              <Card key={s.id} className="flex flex-col">
                {s.rating && <Stars rating={s.rating} />}
                <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-slate-700 sm:text-base dark:text-slate-300">“{s.body}”</blockquote>
                <div className="mt-6 flex items-center gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                  {s.photo_url
                    ? <img src={s.photo_url} alt="" loading="lazy" className="size-10 rounded-full object-cover ring-1 ring-slate-200 dark:ring-slate-700" />
                    : <span aria-hidden="true" className="grid size-10 place-items-center rounded-full bg-brand-50 text-sm font-bold text-brand-700 dark:bg-brand-900/50 dark:text-brand-200">{s.name.split(/\s+/).map((/** @type {string} */ w) => w[0]).slice(0, 2).join('')}</span>}
                  <div>
                    <p className="text-sm font-bold">{s.name}</p>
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
          <div className="grid gap-6 md:grid-cols-3">
            {blogs.map((/** @type {any} */ b) => (
              <Link key={b.id} to={lp(`/blog/${b.slug}`)} className="group flex flex-col overflow-hidden rounded-card bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-slate-200/90 transition duration-200 hover:-translate-y-0.5 hover:shadow-md hover:ring-brand-300 dark:bg-slate-900/90 dark:ring-slate-800 dark:hover:ring-brand-700">
                <Cover src={b.cover_url} title={b.title} fallback={POST_COVERS} className="transition duration-500 group-hover:scale-[1.02]" />
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-xs font-medium text-slate-500">{formatDate(b.published_at)}</p>
                  <p className="mt-2 font-bold leading-snug group-hover:text-brand-600 dark:group-hover:text-brand-300">{b.title}</p>
                  {b.excerpt && <p className="mt-1.5 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">{b.excerpt}</p>}
                  <p className="mt-auto inline-flex items-center gap-1 pt-4 text-xs font-semibold text-brand-600 dark:text-brand-300">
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

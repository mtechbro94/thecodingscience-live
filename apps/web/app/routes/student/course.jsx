import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router';
import { Star } from 'lucide-react';
import { reviewSchema } from '@tcs/shared';
import { Alert, Button, Card } from '~/components/ui';
import { Textarea } from '~/components/blocks/Textarea';
import { DataState, Tabs } from '~/components/dash';
import { mutate, useApi } from '~/features/dash/useApi';
import { useApiForm } from '~/features/auth/useApiForm';
import { embedUrl } from '~/lib/embed';
import { formatDate } from '~/lib/format';
import { cn } from '~/lib/cn';
import { useLiveEvent } from '~/features/realtime/socket';
import { useI18n } from '~/i18n';
import { ClassList } from '~/features/dash/ClassList';
import { CourseProgress, CurriculumModules, FloatingProgress, LessonList, inkOf, providerMeta } from '~/features/dash/LessonList';
import { formatDateTime } from '~/lib/format';

/** Student course space: player, lesson cards with progress, live classes and batch, certificate, curriculum, resources, announcements, review. */
export default function StudentCourse() {
  const { t, locale } = useI18n();
  const { id } = useParams();
  const { data, loading, error, reload } = useApi(`/me/courses/${id}`);
  /** @type {any} */
  const c = data;
  const [current, setCurrent] = useState(/** @type {number | null} */ (null));
  const [completed, setCompleted] = useState(/** @type {number[]} */ ([]));
  const [tab, setTab] = useState('curriculum');
  const [justDone, setJustDone] = useState(/** @type {number | null} */ (null));
  const playerRef = useRef(/** @type {HTMLElement | null} */ (null));
  useLiveEvent(['course.recording.added', 'course.announcement'], (p) => { if (String(p.courseId) === id) void reload(); });

  useEffect(() => {
    if (!c) return;
    setCompleted(c.completed);
    setCurrent((cur) => cur ?? (c.recordings.find((/** @type {any} */ r) => !c.completed.includes(r.id)) ?? c.recordings[0])?.id ?? null);
  }, [c]);

  useEffect(() => {
    if (!justDone) return;
    const timer = setTimeout(() => setJustDone(null), 2400);
    return () => clearTimeout(timer);
  }, [justDone]);

  if (error && /** @type {any} */ (error).status === 403) {
    return (
      <Card className="mx-auto max-w-lg text-center">
        <h1 className="text-xl font-bold">{t('dash.course.notEnrolled')}</h1>
        <Button to={'/courses'} className="mt-4">{t('dash.overview.browse')}</Button>
      </Card>
    );
  }

  const rec = c?.recordings.find((/** @type {any} */ r) => r.id === current);
  const recIndex = c ? c.recordings.indexOf(rec) : -1;
  const src = rec ? embedUrl(rec.url) : null;
  // The first unwatched lesson other than the one playing.
  const nextUp = c?.recordings.find((/** @type {any} */ r) => !completed.includes(r.id) && r.id !== current) ?? null;
  const meta = providerMeta(rec?.provider);

  async function toggle(/** @type {number} */ recordingId, /** @type {boolean} */ done) {
    const res = await mutate(`/me/courses/${id}/progress`, 'PUT', { recordingId, done });
    setCompleted(res.data.completed);
    if (done) setJustDone(recordingId);
    if (res.data.certificate && !c.certificate) void reload();
  }

  /** Play a lesson, bringing the player into view when it has scrolled away (phones). @param {number} recordingId */
  function play(recordingId) {
    setCurrent(recordingId);
    const el = playerRef.current;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <DataState loading={loading} error={error} onRetry={reload} empty={!c}>
      {c && (
        <div className="lesson-ui -m-4 min-h-[calc(100dvh-4rem)] p-4 pb-24 sm:-m-8 sm:p-8 lg:pb-10">
          <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <nav aria-label={t('common.breadcrumb')} className="text-ink-2 mb-3 text-sm"><Link to="/dashboard" className="transition-colors hover:text-[var(--ink)]">{t('dash.nav.learning')}</Link></nav>
              <h1 className="max-w-3xl text-[clamp(1.9rem,3.6vw,3rem)] font-medium leading-[1.02] tracking-[-0.04em]">{c.title}</h1>
              {c.trainer_name && <p className="text-ink-2 mt-2 text-sm">{t('dash.course.with', { name: c.trainer_name })}</p>}
            </div>
          </header>

          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_25rem] xl:grid-cols-[minmax(0,1fr)_27rem]">
            <section ref={playerRef} className="min-w-0 scroll-mt-20 lg:col-start-1 lg:row-start-1" aria-label={t('dash.course.player')}>
              <div className="relative rounded-[26px] p-[1px]" style={{ background: `linear-gradient(135deg, ${meta.accent}88, transparent 40%, transparent 65%, #a855f788)` }}>
                <div aria-hidden="true" className="absolute -inset-6 -z-10 rounded-[40px] opacity-40 blur-3xl" style={{ background: `radial-gradient(circle at 30% 20%, ${meta.accent}, transparent 60%)` }} />
                <div className="aspect-video overflow-hidden rounded-[25px] bg-black">
                  {rec && src ? (
                    <iframe key={rec.id} src={src} title={rec.title} className="page-in size-full" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
                  ) : (
                    <div className="grid size-full place-items-center bg-[radial-gradient(circle_at_50%_40%,#23262c,#0b0c0e)] p-6 text-center text-slate-300">
                      {rec ? (
                        <div key={rec.id} className="page-in">
                          <p className="font-display text-xl font-medium text-white">{rec.title}</p>
                          <a href={rec.url} target="_blank" rel="noopener noreferrer" className="btn-glow mt-5 inline-flex h-10 items-center rounded-full bg-brand-300 px-5 text-sm font-medium text-slate-950 hover:bg-brand-200">{t('dash.course.open')}</a>
                        </div>
                      ) : <p>{t('dash.course.noRecordings')}</p>}
                    </div>
                  )}
                </div>
              </div>
              {rec && (
                <div className="neu mt-4 flex flex-wrap items-center gap-4 rounded-[22px] p-4 sm:flex-nowrap">
                  <span className="neu-inset font-display grid size-12 shrink-0 place-items-center rounded-[14px] text-base font-medium tabular-nums">{String(recIndex + 1).padStart(2, '0')}</span>
                  <div className="min-w-0 flex-1 basis-[calc(100%-4.5rem)] sm:basis-auto">
                    <p className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em]" style={{ color: inkOf(meta.accent) }}>{t('dash.course.nowPlaying')} · {meta.label}</p>
                    <h2 className="mt-0.5 truncate text-lg font-medium tracking-[-0.02em]">{rec.title}</h2>
                  </div>
                  <Button size="sm" className={cn('w-full shrink-0 sm:w-auto', justDone === rec.id && 'just-done')} variant={completed.includes(rec.id) ? 'secondary' : 'primary'} onClick={() => toggle(rec.id, !completed.includes(rec.id))}>
                    {completed.includes(rec.id) ? t('dash.course.watched') : t('dash.course.markWatched')}
                  </Button>
                </div>
              )}
              <div className="mt-8 empty:hidden"><LiveClasses course={c} onPicked={reload} /></div>
            </section>

            <aside aria-label={t('dash.course.recordings')} className="space-y-6 lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
              <CourseProgress done={completed.length} total={c.recordings.length} nextUp={nextUp} onContinue={() => nextUp && play(nextUp.id)}
                certificate={c.certificate} certificateOffered={c.certificate_offered !== false} />
              {c.recordings.length > 0 && (
                <section aria-labelledby="lessons-title">
                  <h2 id="lessons-title" className="mb-4 flex items-baseline justify-between gap-3 px-1">
                    <span className="font-display text-xl font-medium tracking-[-0.03em]">{t('dash.course.lessons')}</span>
                    <span className="text-ink-2 text-xs font-normal">{t('dash.course.watchedOf', { done: completed.length, total: c.recordings.length })}</span>
                  </h2>
                  <div className="-mx-3 px-3 py-1 lg:max-h-[calc(100dvh-24rem)] lg:overflow-y-auto lg:[scrollbar-width:thin]">
                    <LessonList recordings={c.recordings} completed={completed} current={current} nextUp={nextUp} justDone={justDone} onPlay={play} />
                  </div>
                </section>
              )}
            </aside>

            <div className="min-w-0 lg:col-start-1 lg:row-start-2">
              <Tabs value={tab} onChange={setTab} tabs={[
                { id: 'curriculum', label: t('dash.course.curriculum') },
                { id: 'resources', label: t('dash.course.resources'), count: c.resources.length },
                { id: 'announcements', label: t('dash.course.announcements'), count: c.announcements.length },
                { id: 'review', label: t('dash.course.review') },
              ]} />
              <div key={tab} className="page-in mt-2">
                {tab === 'curriculum' && (
                  c.modules.length === 0 ? <p className="text-ink-2 text-sm">{t('dash.course.noCurriculum')}</p> : <CurriculumModules modules={c.modules} />
                )}
                {tab === 'resources' && (
                  c.resources.length === 0 ? <p className="text-ink-2 text-sm">{t('dash.course.noResources')}</p> : (
                    <ul className="neu divide-y divide-[var(--neu-line)] overflow-hidden rounded-[22px]">
                      {c.resources.map((/** @type {any} */ r) => (
                        <li key={r.id} className="flex items-center justify-between gap-3 p-4 text-sm">
                          <span className="font-medium">{r.title}{r.file_type && <span className="text-ink-2 ml-2 text-xs uppercase">{r.file_type}</span>}</span>
                          <a href={r.url} target="_blank" rel="noopener noreferrer" className="font-medium text-brand-700 dark:text-brand-300">{t('dash.course.openResource')}</a>
                        </li>
                      ))}
                    </ul>
                  )
                )}
                {tab === 'announcements' && (
                  c.announcements.length === 0 ? <p className="text-ink-2 text-sm">{t('dash.overview.noAnnouncements')}</p> : (
                    <ul className="space-y-3">
                      {c.announcements.map((/** @type {any} */ a) => (
                        <li key={a.id} className="neu rounded-[22px] p-5"><p className="font-medium">{a.title}</p><p className="text-ink-2 mt-1 whitespace-pre-line text-sm">{a.body}</p><p className="text-ink-2 mt-3 text-xs">{a.author} · {formatDate(a.created_at, locale)}</p></li>
                      ))}
                    </ul>
                  )
                )}
                {tab === 'review' && <ReviewForm slug={c.slug} existing={c.myReview} />}
              </div>
            </div>
          </div>

          <FloatingProgress done={completed.length} total={c.recordings.length} nextUp={nextUp} onContinue={() => nextUp && play(nextUp.id)} />
        </div>
      )}
    </DataState>
  );
}

/** Batch, upcoming classes with Join buttons, or a batch picker when the student has none yet. @param {{ course: any, onPicked: () => void }} props */
function LiveClasses({ course, onPicked }) {
  const { t, locale } = useI18n();
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(0);
  if (course.batch) {
    return (
      <section aria-labelledby="live-classes">
        <h2 id="live-classes" className="mb-1 font-bold">{t('classes.upcoming')}</h2>
        <p className="mb-3 text-sm text-slate-500">{t('classes.batch')}: <span className="font-medium text-slate-700 dark:text-slate-300">{course.batch.name}</span>{course.batch.schedule ? ` · ${course.batch.schedule}` : ''}</p>
        <Card className="p-0"><ClassList sessions={course.sessions} /></Card>
      </section>
    );
  }
  if (!course.openBatches?.length) return null;
  async function pick(/** @type {number} */ batchId) {
    setErr(''); setBusy(batchId);
    try { await mutate(`/me/courses/${course.id}/batch`, 'PUT', { batchId }); onPicked(); } catch (e) { setErr(e instanceof Error ? e.message : String(e)); } finally { setBusy(0); }
  }
  return (
    <section aria-labelledby="pick-batch">
      <h2 id="pick-batch" className="font-bold">{t('classes.pickTitle')}</h2>
      <p className="mb-3 mt-1 text-sm text-slate-500">{t('classes.pickIntro')}</p>
      {err && <Alert tone="danger" className="mb-3">{err}</Alert>}
      <ul className="space-y-2">
        {course.openBatches.map((/** @type {any} */ b) => (
          <li key={b.id}>
            <Card className="p-4 text-sm">
              <p className="font-semibold">{b.name}</p>
              <p className="text-slate-500">{t('classes.starts', { date: formatDateTime(b.starts_at, locale) })}{b.schedule ? ` · ${b.schedule}` : ''}</p>
              {b.seats_left === 0 ? <p className="mt-2 text-xs font-semibold text-slate-500">{t('classes.full')}</p> : (
                <Button size="sm" className="mt-3" disabled={busy === b.id} onClick={() => pick(b.id)}>{t('classes.pick')}</Button>
              )}
            </Card>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** @param {{ slug: string, existing: { rating: number, body: string | null, status: string } | null }} props */
function ReviewForm({ slug, existing }) {
  const { t } = useI18n();
  const [sent, setSent] = useState(existing?.status ?? '');
  const { form, onSubmit, formError, fieldError, submitting } = useApiForm(reviewSchema, async (values) => {
    await mutate(`/courses/${slug}/reviews`, 'POST', values);
    setSent('pending');
  }, { rating: existing?.rating ?? 5, body: existing?.body ?? '' });
  const rating = Number(form.watch('rating'));
  return (
    <Card className="max-w-xl">
      {sent === 'pending' && <Alert tone="info" className="mb-4">{t('dash.course.reviewPending')}</Alert>}
      {sent === 'approved' && <Alert tone="success" className="mb-4">{t('dash.course.reviewLive')}</Alert>}
      {formError && <Alert tone="danger" className="mb-4">{formError}</Alert>}
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <fieldset>
          <legend className="text-sm font-medium">{t('dash.course.yourRating')}</legend>
          <div className="mt-2 flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <label key={n} className="cursor-pointer p-0.5">
                <input type="radio" value={n} className="sr-only" checked={rating === n} onChange={() => form.setValue('rating', n)} />
                <Star aria-hidden="true" className={cn('size-7', n <= rating ? 'text-amber-400' : 'text-slate-300 dark:text-slate-600')} fill="currentColor" />
                <span className="sr-only">{t('dash.course.stars', { count: n })}</span>
              </label>
            ))}
          </div>
          {fieldError('rating') && <p className="text-sm text-danger">{fieldError('rating')}</p>}
        </fieldset>
        <Textarea label={t('dash.course.reviewBody')} error={fieldError('body')} {...form.register('body')} />
        <Button type="submit" disabled={submitting}>{existing ? t('dash.course.updateReview') : t('dash.course.postReview')}</Button>
      </form>
    </Card>
  );
}

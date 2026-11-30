import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { Check, Star } from 'lucide-react';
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
import { formatDateTime } from '~/lib/format';

/** Student course space: live classes and batch, certificate, recording player, curriculum, resources, announcements, review. */
export default function StudentCourse() {
  const { t, locale } = useI18n();
  const { id } = useParams();
  const { data, loading, error, reload } = useApi(`/me/courses/${id}`);
  /** @type {any} */
  const c = data;
  const [current, setCurrent] = useState(/** @type {number | null} */ (null));
  const [completed, setCompleted] = useState(/** @type {number[]} */ ([]));
  const [tab, setTab] = useState('curriculum');
  useLiveEvent(['course.recording.added', 'course.announcement'], (p) => { if (String(p.courseId) === id) void reload(); });

  useEffect(() => {
    if (!c) return;
    setCompleted(c.completed);
    setCurrent((cur) => cur ?? (c.recordings.find((/** @type {any} */ r) => !c.completed.includes(r.id)) ?? c.recordings[0])?.id ?? null);
  }, [c]);

  if (error && /** @type {any} */ (error).status === 403) {
    return (
      <Card className="mx-auto max-w-lg text-center">
        <h1 className="text-xl font-bold">{t('dash.course.notEnrolled')}</h1>
        <Button to={locale === 'hi' ? '/hi/courses' : '/courses'} className="mt-4">{t('dash.overview.browse')}</Button>
      </Card>
    );
  }

  const rec = c?.recordings.find((/** @type {any} */ r) => r.id === current);
  const src = rec ? embedUrl(rec.url) : null;

  async function toggle(/** @type {number} */ recordingId, /** @type {boolean} */ done) {
    const res = await mutate(`/me/courses/${id}/progress`, 'PUT', { recordingId, done });
    setCompleted(res.data.completed);
    if (res.data.certificate && !c.certificate) void reload();
  }

  return (
    <DataState loading={loading} error={error} onRetry={reload} empty={!c}>
      {c && (
        <>
          <nav aria-label={t('common.breadcrumb')} className="mb-2 text-sm"><Link to="/dashboard" className="text-brand-700 dark:text-brand-300">{t('dash.nav.learning')}</Link></nav>
          <h1 className="text-2xl font-extrabold">{c.title}</h1>
          {c.trainer_name && <p className="mt-1 text-sm text-slate-500">{t('dash.course.with', { name: c.trainer_name })}</p>}

          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <section className="min-w-0 lg:col-span-2" aria-label={t('dash.course.player')}>
              <div className="aspect-video overflow-hidden rounded-card bg-slate-900">
                {rec && src ? (
                  <iframe key={rec.id} src={src} title={rec.title} className="size-full" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
                ) : (
                  <div className="grid size-full place-items-center p-6 text-center text-slate-300">
                    {rec ? (
                      <div>
                        <p className="font-semibold text-white">{rec.title}</p>
                        <a href={rec.url} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex h-10 items-center rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700">{t('dash.course.open')}</a>
                      </div>
                    ) : <p>{t('dash.course.noRecordings')}</p>}
                  </div>
                )}
              </div>
              {rec && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-bold">{rec.title}</h2>
                  <Button size="sm" variant={completed.includes(rec.id) ? 'secondary' : 'primary'} onClick={() => toggle(rec.id, !completed.includes(rec.id))}>
                    {completed.includes(rec.id) ? t('dash.course.watched') : t('dash.course.markWatched')}
                  </Button>
                </div>
              )}

              <div className="mt-8">
                <Tabs value={tab} onChange={setTab} tabs={[
                  { id: 'curriculum', label: t('dash.course.curriculum') },
                  { id: 'resources', label: t('dash.course.resources'), count: c.resources.length },
                  { id: 'announcements', label: t('dash.course.announcements'), count: c.announcements.length },
                  { id: 'review', label: t('dash.course.review') },
                ]} />
                {tab === 'curriculum' && (
                  c.modules.length === 0 ? <p className="text-sm text-slate-500">{t('dash.course.noCurriculum')}</p> : (
                    <ol className="space-y-3">
                      {c.modules.map((/** @type {any} */ m, /** @type {number} */ i) => (
                        <li key={m.id}>
                          <Card className="p-4">
                            <p className="font-semibold">{i + 1}. {m.title}</p>
                            {m.lessons?.length > 0 && <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600 dark:text-slate-400">{m.lessons.map((/** @type {string} */ l) => <li key={l}>{l}</li>)}</ul>}
                          </Card>
                        </li>
                      ))}
                    </ol>
                  )
                )}
                {tab === 'resources' && (
                  c.resources.length === 0 ? <p className="text-sm text-slate-500">{t('dash.course.noResources')}</p> : (
                    <ul className="divide-y divide-slate-100 rounded-card bg-white ring-1 ring-slate-200 dark:divide-slate-800 dark:bg-slate-900 dark:ring-slate-800">
                      {c.resources.map((/** @type {any} */ r) => (
                        <li key={r.id} className="flex items-center justify-between gap-3 p-4 text-sm">
                          <span className="font-medium">{r.title}{r.file_type && <span className="ml-2 text-xs uppercase text-slate-500">{r.file_type}</span>}</span>
                          <a href={r.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-700 dark:text-brand-300">{t('dash.course.openResource')}</a>
                        </li>
                      ))}
                    </ul>
                  )
                )}
                {tab === 'announcements' && (
                  c.announcements.length === 0 ? <p className="text-sm text-slate-500">{t('dash.overview.noAnnouncements')}</p> : (
                    <ul className="space-y-3">
                      {c.announcements.map((/** @type {any} */ a) => (
                        <li key={a.id}><Card className="p-4"><p className="font-semibold">{a.title}</p><p className="mt-1 whitespace-pre-line text-sm text-slate-600 dark:text-slate-400">{a.body}</p><p className="mt-2 text-xs text-slate-500">{a.author} · {formatDate(a.created_at, locale)}</p></Card></li>
                      ))}
                    </ul>
                  )
                )}
                {tab === 'review' && <ReviewForm slug={c.slug} existing={c.myReview} />}
              </div>
            </section>

            <aside aria-label={t('dash.course.recordings')} className="space-y-6">
              <LiveClasses course={c} onPicked={reload} />
              {c.certificate ? (
                <Card className="border-l-4 border-emerald-500 p-4">
                  <h2 className="font-bold">{t('classes.certTitle')}</h2>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{t('classes.certReady')}</p>
                  <Button to={`/verify/${c.certificate.code}`} size="sm" className="mt-3">{t('classes.certView')}</Button>
                </Card>
              ) : c.certificate_offered !== false && c.recordings.length > 0 && (
                <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600 dark:bg-slate-800/60 dark:text-slate-400">{t('classes.certEarn')}</p>
              )}
              <div>
              <h2 className="mb-3 font-bold">{t('dash.course.recordings')} <span className="text-sm font-normal text-slate-500">{t('dash.course.watchedOf', { done: completed.length, total: c.recordings.length })}</span></h2>
              <ol className="space-y-1">
                {c.recordings.map((/** @type {any} */ r, /** @type {number} */ i) => (
                  <li key={r.id}>
                    <button type="button" onClick={() => setCurrent(r.id)} aria-current={r.id === current ? 'true' : undefined}
                      className={cn('flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm',
                        r.id === current ? 'bg-brand-50 font-semibold text-brand-800 dark:bg-brand-900/40 dark:text-brand-100' : 'hover:bg-slate-100 dark:hover:bg-slate-800')}>
                      <span aria-hidden="true" className={cn('grid size-6 shrink-0 place-items-center rounded-full text-xs',
                        completed.includes(r.id) ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300')}>
                        {completed.includes(r.id) ? <Check className="size-3.5" strokeWidth={3} /> : i + 1}
                      </span>
                      <span className="min-w-0 flex-1 truncate">{r.title}</span>
                      {completed.includes(r.id) && <span className="sr-only">{t('dash.course.watchedSr')}</span>}
                    </button>
                  </li>
                ))}
              </ol>
              </div>
            </aside>
          </div>
        </>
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

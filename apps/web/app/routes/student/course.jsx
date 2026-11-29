import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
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

/** Student course space: recording player, curriculum, resources, announcements, review. */
export default function StudentCourse() {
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
        <h1 className="text-xl font-bold">You're not enrolled in this course</h1>
        <Button to="/courses" className="mt-4">Browse courses</Button>
      </Card>
    );
  }

  const rec = c?.recordings.find((/** @type {any} */ r) => r.id === current);
  const src = rec ? embedUrl(rec.url) : null;

  async function toggle(/** @type {number} */ recordingId, /** @type {boolean} */ done) {
    const res = await mutate(`/me/courses/${id}/progress`, 'PUT', { recordingId, done });
    setCompleted(res.data.completed);
  }

  return (
    <DataState loading={loading} error={error} onRetry={reload} empty={!c}>
      {c && (
        <>
          <nav aria-label="Breadcrumb" className="mb-2 text-sm"><Link to="/dashboard" className="text-brand-700 dark:text-brand-300">My learning</Link></nav>
          <h1 className="text-2xl font-extrabold">{c.title}</h1>
          {c.trainer_name && <p className="mt-1 text-sm text-slate-500">with {c.trainer_name}</p>}

          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <section className="min-w-0 lg:col-span-2" aria-label="Player">
              <div className="aspect-video overflow-hidden rounded-card bg-slate-900">
                {rec && src ? (
                  <iframe key={rec.id} src={src} title={rec.title} className="size-full" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
                ) : (
                  <div className="grid size-full place-items-center p-6 text-center text-slate-300">
                    {rec ? (
                      <div>
                        <p className="font-semibold text-white">{rec.title}</p>
                        <a href={rec.url} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex h-10 items-center rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700">Open recording</a>
                      </div>
                    ) : <p>Recordings will appear here once your trainer adds them.</p>}
                  </div>
                )}
              </div>
              {rec && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-bold">{rec.title}</h2>
                  <Button size="sm" variant={completed.includes(rec.id) ? 'secondary' : 'primary'} onClick={() => toggle(rec.id, !completed.includes(rec.id))}>
                    {completed.includes(rec.id) ? '✓ Watched' : 'Mark as watched'}
                  </Button>
                </div>
              )}

              <div className="mt-8">
                <Tabs value={tab} onChange={setTab} tabs={[
                  { id: 'curriculum', label: 'Curriculum' },
                  { id: 'resources', label: 'Resources', count: c.resources.length },
                  { id: 'announcements', label: 'Announcements', count: c.announcements.length },
                  { id: 'review', label: 'Review' },
                ]} />
                {tab === 'curriculum' && (
                  c.modules.length === 0 ? <p className="text-sm text-slate-500">The curriculum hasn't been published yet.</p> : (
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
                  c.resources.length === 0 ? <p className="text-sm text-slate-500">No resources yet.</p> : (
                    <ul className="divide-y divide-slate-100 rounded-card bg-white ring-1 ring-slate-200 dark:divide-slate-800 dark:bg-slate-900 dark:ring-slate-800">
                      {c.resources.map((/** @type {any} */ r) => (
                        <li key={r.id} className="flex items-center justify-between gap-3 p-4 text-sm">
                          <span className="font-medium">{r.title}{r.file_type && <span className="ml-2 text-xs uppercase text-slate-500">{r.file_type}</span>}</span>
                          <a href={r.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-700 dark:text-brand-300">Open</a>
                        </li>
                      ))}
                    </ul>
                  )
                )}
                {tab === 'announcements' && (
                  c.announcements.length === 0 ? <p className="text-sm text-slate-500">No announcements yet.</p> : (
                    <ul className="space-y-3">
                      {c.announcements.map((/** @type {any} */ a) => (
                        <li key={a.id}><Card className="p-4"><p className="font-semibold">{a.title}</p><p className="mt-1 whitespace-pre-line text-sm text-slate-600 dark:text-slate-400">{a.body}</p><p className="mt-2 text-xs text-slate-500">{a.author} · {formatDate(a.created_at)}</p></Card></li>
                      ))}
                    </ul>
                  )
                )}
                {tab === 'review' && <ReviewForm slug={c.slug} existing={c.myReview} />}
              </div>
            </section>

            <aside aria-label="Recordings">
              <h2 className="mb-3 font-bold">Recordings <span className="text-sm font-normal text-slate-500">({completed.length}/{c.recordings.length} watched)</span></h2>
              <ol className="space-y-1">
                {c.recordings.map((/** @type {any} */ r, /** @type {number} */ i) => (
                  <li key={r.id}>
                    <button type="button" onClick={() => setCurrent(r.id)} aria-current={r.id === current ? 'true' : undefined}
                      className={cn('flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm',
                        r.id === current ? 'bg-brand-50 font-semibold text-brand-800 dark:bg-brand-900/40 dark:text-brand-100' : 'hover:bg-slate-100 dark:hover:bg-slate-800')}>
                      <span aria-hidden="true" className={cn('grid size-6 shrink-0 place-items-center rounded-full text-xs',
                        completed.includes(r.id) ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300')}>
                        {completed.includes(r.id) ? '✓' : i + 1}
                      </span>
                      <span className="min-w-0 flex-1 truncate">{r.title}</span>
                      {completed.includes(r.id) && <span className="sr-only">(watched)</span>}
                    </button>
                  </li>
                ))}
              </ol>
            </aside>
          </div>
        </>
      )}
    </DataState>
  );
}

/** @param {{ slug: string, existing: { rating: number, body: string | null, status: string } | null }} props */
function ReviewForm({ slug, existing }) {
  const [sent, setSent] = useState(existing?.status ?? '');
  const { form, onSubmit, formError, fieldError, submitting } = useApiForm(reviewSchema, async (values) => {
    await mutate(`/courses/${slug}/reviews`, 'POST', values);
    setSent('pending');
  }, { rating: existing?.rating ?? 5, body: existing?.body ?? '' });
  const rating = Number(form.watch('rating'));
  return (
    <Card className="max-w-xl">
      {sent === 'pending' && <Alert tone="info" className="mb-4">Thanks! Your review is waiting for approval.</Alert>}
      {sent === 'approved' && <Alert tone="success" className="mb-4">Your review is live. Editing it sends it back for approval.</Alert>}
      {formError && <Alert tone="danger" className="mb-4">{formError}</Alert>}
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <fieldset>
          <legend className="text-sm font-medium">Your rating</legend>
          <div className="mt-2 flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <label key={n} className="cursor-pointer text-2xl">
                <input type="radio" value={n} className="sr-only" checked={rating === n} onChange={() => form.setValue('rating', n)} />
                <span aria-hidden="true" className={n <= rating ? 'text-amber-400' : 'text-slate-300 dark:text-slate-600'}>★</span>
                <span className="sr-only">{n} star{n > 1 ? 's' : ''}</span>
              </label>
            ))}
          </div>
          {fieldError('rating') && <p className="text-sm text-danger">{fieldError('rating')}</p>}
        </fieldset>
        <Textarea label="What did you think? (optional)" error={fieldError('body')} {...form.register('body')} />
        <Button type="submit" disabled={submitting}>{existing ? 'Update review' : 'Post review'}</Button>
      </form>
    </Card>
  );
}

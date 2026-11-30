import { useState } from 'react';
import { Link, useLoaderData } from 'react-router';
import { demoRequestSchema } from '@tcs/shared';
import { Alert, Badge, Button, Card, Input, Textarea } from '~/components/ui';
import { useApiForm } from '~/features/auth/useApiForm';
import { api } from '~/lib/api';
import { Cover, Prose } from '~/components/blocks';
import { formatDate, formatDateTime, formatINR } from '~/lib/format';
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
    ...(data.course.faqs?.length ? [{ 'script:ld+json': {
      '@context': 'https://schema.org', '@type': 'FAQPage',
      mainEntity: data.course.faqs.map((/** @type {{ q: string, a: string }} */ f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    } }] : []),
  ] : [];

/** A titled bullet list section, skipped when empty. @param {{ id: string, title: string, items?: string[], tick?: boolean }} props */
function ListSection({ id, title, items, tick }) {
  if (!items?.length) return null;
  return (
    <section aria-labelledby={id} className="mt-12">
      <h2 id={id} className="text-2xl font-bold">{title}</h2>
      <ul className={tick ? 'mt-4 grid gap-3 sm:grid-cols-2' : 'mt-4 space-y-2'}>
        {items.map((x) => (
          <li key={x} className="flex gap-2 text-slate-700 dark:text-slate-300">
            <span aria-hidden="true" className={tick ? 'font-bold text-emerald-600' : 'text-brand-600'}>{tick ? '✓' : '•'}</span>{x}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** "Book a free demo class": a lead form for visitors who aren't ready to pay. @param {{ slug: string }} props */
function DemoForm({ slug }) {
  const { t } = useI18n();
  const [done, setDone] = useState('');
  const { form, onSubmit, formError, fieldError, submitting } = useApiForm(demoRequestSchema, async (values) => {
    const res = await api('/demo-requests', { body: values });
    setDone(res.data.message);
    form.reset({ courseSlug: slug });
  }, { courseSlug: slug });
  return (
    <section id="demo" aria-labelledby="demo-title" className="mt-12 scroll-mt-24">
      <Card className="bg-gradient-to-br from-brand-50 to-white dark:from-brand-900/30 dark:to-slate-900">
        <h2 id="demo-title" className="text-2xl font-bold">{t('course.demoTitle')}</h2>
        <p className="mt-1 text-slate-600 dark:text-slate-400">{t('course.demoIntro')}</p>
        {done ? <Alert tone="success" className="mt-5">{done}</Alert> : (
          <form onSubmit={onSubmit} noValidate className="mt-5 grid gap-4 sm:grid-cols-2">
            {formError && <Alert tone="danger" className="sm:col-span-2">{formError}</Alert>}
            <input type="hidden" {...form.register('courseSlug')} />
            <Input label={t('common.name')} autoComplete="name" error={fieldError('name')} {...form.register('name')} />
            <Input label={t('common.phone')} type="tel" autoComplete="tel" error={fieldError('phone')} {...form.register('phone')} />
            <Input label={t('common.email')} type="email" autoComplete="email" error={fieldError('email')} {...form.register('email')} />
            <Input label={t('course.demoTime')} error={fieldError('preferredTime')} {...form.register('preferredTime')} />
            <Textarea label={t('course.demoMessage')} className="sm:col-span-2" rows={3} error={fieldError('message')} {...form.register('message')} />
            <div className="sm:col-span-2"><Button type="submit" disabled={submitting}>{submitting ? t('common.sending') : t('course.demoSend')}</Button></div>
          </form>
        )}
      </Card>
    </section>
  );
}

export default function CourseDetail() {
  const { course, reviews } = useLoaderData();
  const { t, lp, locale } = useI18n();
  /** @type {any[]} */
  const batches = course.batches ?? [];
  const batch = !batches.length && course.next_batch_at ? new Intl.DateTimeFormat(`${locale}-IN`, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' }).format(new Date(course.next_batch_at)) : null;
  return (
    <div className="mx-auto grid max-w-7xl gap-10 px-4 pb-28 pt-10 sm:px-6 lg:grid-cols-[1fr_360px] lg:pb-10">
      <article>
        <nav aria-label={t('common.breadcrumb')} className="text-sm text-slate-500"><Link to={lp('/courses')} className="hover:underline">{t('courses.title')}</Link> / {course.title}</nav>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">{course.title}</h1>
        {course.summary && <p className="mt-3 text-lg text-slate-600 dark:text-slate-400">{course.summary}</p>}
        <div className="mt-4 flex flex-wrap gap-2">
          <Badge tone="neutral">{t(`level.${course.level}`)}</Badge>
          {course.duration && <Badge tone="neutral">{course.duration}</Badge>}
          <Badge tone="neutral">{t(`course.mode_${course.mode ?? 'online'}`)}</Badge>
          {course.certificate && <Badge tone="success">{t('course.certificate')}</Badge>}
          {course.review_count > 0 && <Badge tone="warning">★ {course.rating} · {t('course.reviews', { count: course.review_count })}</Badge>}
        </div>

        <ListSection id="learn" title={t('course.learn')} items={course.outcomes} tick />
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

        <ListSection id="projects" title={t('course.projects')} items={course.projects} />
        {course.tools?.length > 0 && (
          <section aria-labelledby="tools" className="mt-12">
            <h2 id="tools" className="text-2xl font-bold">{t('course.tools')}</h2>
            <ul className="mt-4 flex flex-wrap gap-2">{course.tools.map((/** @type {string} */ x) => <li key={x}><Badge tone="neutral">{x}</Badge></li>)}</ul>
          </section>
        )}
        <ListSection id="prerequisites" title={t('course.prerequisites')} items={course.prerequisites} />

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
        {course.faqs?.length > 0 && (
          <section aria-labelledby="faq" className="mt-12">
            <h2 id="faq" className="text-2xl font-bold">{t('course.faq')}</h2>
            <div className="mt-4 divide-y divide-slate-200 overflow-hidden rounded-card ring-1 ring-slate-200 dark:divide-slate-800 dark:ring-slate-800">
              {course.faqs.map((/** @type {{ q: string, a: string }} */ f) => (
                <details key={f.q} className="bg-white dark:bg-slate-900">
                  <summary className="cursor-pointer px-5 py-4 font-semibold">{f.q}</summary>
                  <p className="whitespace-pre-line px-5 pb-4 text-sm text-slate-600 dark:text-slate-400">{f.a}</p>
                </details>
              ))}
            </div>
          </section>
        )}

        <DemoForm slug={course.slug} />
      </article>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <Card className="overflow-hidden p-0">
          <Cover src={course.cover_url} title={course.title} />
          <div className="space-y-4 p-6">
            <p className="text-3xl font-extrabold">{formatINR(course.price_paise)}</p>
            {!batches.length && course.seats_left != null && <p className="text-sm font-semibold text-accent-600">{t('course.seatsLeft', { count: course.seats_left })}</p>}
            <Button to={`/checkout/course/${course.slug}`} size="lg" className="w-full">{t('common.enrollNow')}</Button>
            <a href="#demo" className="block text-center text-sm font-semibold text-brand-700 hover:underline dark:text-brand-300">{t('course.demoCta')}</a>
            <p className="text-center text-xs text-slate-500">{t('course.payNote')}</p>
            {batches.length > 0 && (
              <section aria-labelledby="batches" className="border-t border-slate-200 pt-4 dark:border-slate-800">
                <h2 id="batches" className="text-sm font-bold">{t('classes.batches')}</h2>
                <ul className="mt-2 space-y-2">
                  {batches.map((b) => (
                    <li key={b.id} className="rounded-xl p-3 text-sm ring-1 ring-slate-200 dark:ring-slate-700">
                      <p className="font-semibold">{b.name}</p>
                      <p className="text-slate-600 dark:text-slate-400">{t('classes.starts', { date: formatDateTime(b.starts_at, locale) })}</p>
                      {b.schedule && <p className="text-slate-600 dark:text-slate-400">{b.schedule}</p>}
                      <div className="mt-2 flex items-center justify-between gap-2">
                        {b.seats_left === 0 ? <span className="text-xs font-semibold text-slate-500">{t('classes.full')}</span>
                          : <span className="text-xs font-semibold text-accent-600">{b.seats_left != null && b.seats_left <= 10 ? t('classes.seatsLeft', { count: b.seats_left }) : t(`course.mode_${b.mode}`)}</span>}
                        {b.seats_left !== 0 && <Link to={`/checkout/course/${course.slug}?batch=${b.id}`} className="text-sm font-semibold text-brand-700 hover:underline dark:text-brand-300">{t('classes.enrollBatch')} →</Link>}
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {(batch || (!batches.length && course.schedule)) && (
              <dl className="space-y-2 border-t border-slate-200 pt-4 text-sm dark:border-slate-800">
                {batch && <div className="flex justify-between gap-3"><dt className="text-slate-500">{t('course.nextBatch')}</dt><dd className="text-right font-semibold">{batch}</dd></div>}
                {!batches.length && course.schedule && <div className="flex justify-between gap-3"><dt className="text-slate-500">{t('course.schedule')}</dt><dd className="text-right font-semibold">{course.schedule}</dd></div>}
              </dl>
            )}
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

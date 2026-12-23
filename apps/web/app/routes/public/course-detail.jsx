import { useState } from 'react';
import { Link, useLoaderData, useRouteLoaderData } from 'react-router';
import { Check, ChevronDown, ChevronRight, CreditCard, FileDown, PlayCircle, Star, UserCheck } from 'lucide-react';
import { demoRequestSchema, emiOffer } from '@tcs/shared';
import { Alert, Badge, Button, Card, Input, Stars, Textarea } from '~/components/ui';
import { useApiForm } from '~/features/auth/useApiForm';
import { api } from '~/lib/api';
import { Cover, Photo, Prose } from '~/components/blocks';
import { formatDate, formatDateTime, formatINR } from '~/lib/format';
import { embedUrl } from '~/lib/embed';
import { load, loadOr } from '~/lib/loaders';
import { seo } from '~/lib/seo';
import { useI18n } from '~/i18n';

/** @param {{ params: { slug: string }, request: Request }} args */
export async function loader({ params, request }) {
  const [course, reviews] = await Promise.all([
    load(`/courses/${params.slug}`),
    loadOr(`/courses/${params.slug}/reviews?limit=6`, { data: [] }),
  ]);
  return { course: course.data, reviews: reviews.data };
}

/** @param {{ data: any, location: { pathname: string } }} args */
export const meta = ({ data, location }) =>
  data ? [
    ...seo({
      title: data.course.title,
      description: data.course.summary || `${data.course.title} — live mentor-led course at The Coding Science.`,
      image: data.course.cover_url,
    }),
    { 'script:ld+json': {
      '@context': 'https://schema.org', '@type': 'Course', name: data.course.title, description: data.course.summary,
      provider: { '@type': 'Organization', name: 'The Coding Science', sameAs: 'https://thecodingscience.com' },
      ...(data.course.cover_url ? { image: data.course.cover_url } : {}),
      offers: { '@type': 'Offer', category: 'Paid', price: (data.course.price_paise / 100).toFixed(2), priceCurrency: 'INR', availability: 'https://schema.org/InStock' },
      hasCourseInstance: { '@type': 'CourseInstance', courseMode: data.course.mode === 'offline' ? 'Onsite' : data.course.mode === 'hybrid' ? 'Blended' : 'Online',
        ...(data.course.trainer ? { instructor: { '@type': 'Person', name: data.course.trainer.name } } : {}) },
      ...(data.course.review_count > 0 ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: data.course.rating, reviewCount: data.course.review_count } } : {}),
    } },
    ...(data.course.faqs?.length ? [{ 'script:ld+json': {
      '@context': 'https://schema.org', '@type': 'FAQPage',
      mainEntity: data.course.faqs.map((/** @type {{ q: string, a: string }} */ f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    } }] : []),
  ] : [];

/** A titled bullet list section, skipped when empty. @param {{ id: string, title: string, items?: string[], tick?: boolean, icon?: import('lucide-react').LucideIcon }} props */
function ListSection({ id, title, items, tick, icon: Icon = tick ? Check : ChevronRight }) {
  if (!items?.length) return null;
  return (
    <section aria-labelledby={id} className="mt-12 first:mt-0 sm:mt-16 sm:first:mt-0">
      <h2 id={id} className="text-3xl font-medium">{title}</h2>
      <ul className={tick ? 'mt-4 grid gap-3 sm:grid-cols-2' : 'mt-4 space-y-2'}>
        {items.map((x) => (
          <li key={x} className="flex gap-2 text-slate-700 dark:text-slate-300">
            <Icon aria-hidden="true" className={tick ? 'mt-0.5 size-5 shrink-0 text-emerald-600 dark:text-emerald-400' : 'mt-0.5 size-5 shrink-0 text-brand-600 dark:text-brand-300'} strokeWidth={tick ? 2.5 : 2} />{x}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Remove seeded markdown sections that duplicate structured Outcomes/Projects lists. @param {string} html @param {{ hasOutcomes: boolean, hasProjects: boolean }} opts */
function cleanDescriptionHtml(html, { hasOutcomes, hasProjects }) {
  let out = html || '';
  if (hasOutcomes) out = out.replace(/<h2[^>]*>\s*What you(?:'ll| will) learn\s*<\/h2>\s*<ul>[\s\S]*?<\/ul>/gi, '');
  if (hasProjects) out = out.replace(/<h2[^>]*>\s*Projects(?:\s+you(?:'ll| will)\s+build)?\s*<\/h2>\s*<ul>[\s\S]*?<\/ul>/gi, '');
  return out.trim();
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
    <section id="demo" aria-labelledby="demo-title" className="mt-16 scroll-mt-24">
      <Card className="relative overflow-hidden p-7 sm:p-9">
        <div aria-hidden="true" className="absolute -right-16 -top-16 size-64 rounded-full bg-brand-300/15 blur-3xl" />
        <h2 id="demo-title" className="text-3xl font-medium">{t('course.demoTitle')}</h2>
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
  const strike = course.original_price_paise > course.price_paise ? course.original_price_paise : null;
  const preview = course.preview_url ? embedUrl(course.preview_url) : null;
  // Public settings come from the site layout's loader (no extra request).
  const emi = emiOffer(course.price_paise, /** @type {any} */ (useRouteLoaderData('components/layout/SiteLayout')));
  const lessonCount = course.modules.reduce((/** @type {number} */ n, /** @type {any} */ m) => n + m.lessons.length, 0);
  const batch = !batches.length && course.next_batch_at ? new Intl.DateTimeFormat(`${locale}-IN`, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' }).format(new Date(course.next_batch_at)) : null;
  const descriptionHtml = cleanDescriptionHtml(course.description_html, {
    hasOutcomes: Boolean(course.outcomes?.length),
    hasProjects: Boolean(course.projects?.length),
  });
  const [openModules, setOpenModules] = useState(/** @type {Set<number>} */ () => new Set([0]));
  const allOpen = course.modules.length > 0 && openModules.size === course.modules.length;
  const toggleModule = (/** @type {number} */ idx) => {
    setOpenModules((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx); else next.add(idx);
      return next;
    });
  };
  const toggleAllModules = () => {
    setOpenModules(allOpen ? new Set() : new Set(course.modules.map((/** @type {any} */ _, /** @type {number} */ idx) => idx)));
  };
  return (
    <>
    <header className="relative isolate overflow-hidden border-b border-white/10 bg-slate-950 text-white">
      <Photo name="ai-circuit" alt="" priority className="pointer-events-none absolute inset-0 -z-20 size-full object-cover opacity-70" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-slate-950/92 via-slate-950/75 to-brand-950/55" />
      <div className="rise mx-auto max-w-7xl px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-14 lg:pr-[440px]">
        <nav aria-label={t('common.breadcrumb')} className="text-sm text-slate-300"><Link to={lp('/courses')} className="transition-colors hover:text-white">{t('courses.title')}</Link> <span aria-hidden="true">/</span> <span>{course.title}</span></nav>
        <h1 className="mt-5 text-2xl font-bold leading-[1.15] tracking-tight text-white text-balance sm:text-3xl lg:text-4xl">{course.title}</h1>
        {course.summary && <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">{course.summary}</p>}
        <div className="mt-7 flex flex-wrap gap-2">
          <Badge tone="neutral" className="bg-white/10 text-slate-100 ring-white/20">{t(`level.${course.level}`)}</Badge>
          {course.duration && <Badge tone="neutral" className="bg-white/10 text-slate-100 ring-white/20">{course.duration}</Badge>}
          <Badge tone="neutral" className="bg-white/10 text-slate-100 ring-white/20">{t(`course.mode_${course.mode ?? 'online'}`)}</Badge>
          {course.certificate && <Badge tone="success">{t('course.certificate')}</Badge>}
          {course.review_count > 0 && <Badge tone="warning" className="gap-1"><Star aria-hidden="true" className="size-3.5" fill="currentColor" />{course.rating} · {t('course.reviews', { count: course.review_count })}</Badge>}
        </div>
      </div>
    </header>
    <div className="mx-auto grid max-w-7xl gap-10 px-4 pb-28 pt-12 sm:px-6 lg:grid-cols-[1fr_380px] lg:gap-16 lg:pb-16">
      <article className="min-w-0">

        {preview && (
          <section aria-labelledby="preview">
            <h2 id="preview" className="sr-only">{t('course.preview')}</h2>
            <div className="aspect-video overflow-hidden rounded-card bg-slate-900 shadow-2xl ring-1 ring-slate-900/10 dark:ring-white/10">
              <iframe src={preview} title={`${t('course.preview')}: ${course.title}`} loading="lazy" className="size-full" allow="encrypted-media; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" />
            </div>
          </section>
        )}
        {!preview && course.preview_url && (
          <a href={course.preview_url} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 font-semibold text-brand-700 hover:underline dark:text-brand-300">
            <PlayCircle aria-hidden="true" className="size-5" />{t('course.watchPreview')}
          </a>
        )}

        <ListSection id="learn" title={t('course.learn')} items={course.outcomes} tick />
        <ListSection id="audience" title={t('course.audience')} items={course.audience} icon={UserCheck} />
        {descriptionHtml && <section className="mt-10 first:mt-0"><Prose html={descriptionHtml} /></section>}

        {course.modules.length > 0 && (
          <section aria-labelledby="curriculum" className="mt-16">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 id="curriculum" className="text-3xl font-semibold">{t('course.curriculum')}</h2>
              <div className="flex items-center gap-4">
                <p className="text-sm text-slate-500">{t('course.modules', { count: course.modules.length })} · {t('course.totals', { count: lessonCount })}</p>
                <button
                  type="button"
                  onClick={toggleAllModules}
                  className="text-xs font-semibold text-brand-700 hover:underline dark:text-brand-300"
                >
                  {allOpen ? 'Collapse all' : 'Expand all'}
                </button>
              </div>
            </div>
            <div className="glass mt-6 divide-y divide-slate-900/[0.07] overflow-hidden rounded-card dark:divide-white/[0.07]">
              {course.modules.map((/** @type {any} */ m, /** @type {number} */ i) => {
                const isOpen = openModules.has(i);
                return (
                  <div key={m.id} className="transition-colors data-[open=true]:bg-slate-900/[0.02] dark:data-[open=true]:bg-white/[0.03]" data-open={isOpen}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => toggleModule(i)}
                      className="flex w-full items-center justify-between gap-3 px-6 py-5 text-left font-medium transition-colors hover:text-brand-700 dark:hover:text-brand-300"
                    >
                      <span className="flex items-baseline gap-4"><span className="font-display tabular-nums text-sm text-slate-500">{String(i + 1).padStart(2, '0')}</span>{m.title}</span>
                      <span className="flex shrink-0 items-center gap-2 text-sm font-normal text-slate-500">{t('course.lessons', { count: m.lessons.length })}<ChevronDown aria-hidden="true" className={`size-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} /></span>
                    </button>
                    {isOpen && (
                      <ul className="space-y-2.5 px-6 pb-5 pl-[3.75rem] text-sm text-slate-600 dark:text-slate-400">
                        {m.lessons.map((/** @type {any} */ l, /** @type {number} */ j) => <li key={j} className="flex gap-2"><PlayCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-slate-400" />{typeof l === 'string' ? l : l.title}</li>)}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        <ListSection id="projects" title={t('course.projects')} items={course.projects} />
        {course.tools?.length > 0 && (
          <section aria-labelledby="tools" className="mt-16">
            <h2 id="tools" className="text-3xl font-medium">{t('course.tools')}</h2>
            <ul className="mt-4 flex flex-wrap gap-2">{course.tools.map((/** @type {string} */ x) => <li key={x}><Badge tone="neutral">{x}</Badge></li>)}</ul>
          </section>
        )}
        <ListSection id="prerequisites" title={t('course.prerequisites')} items={course.prerequisites} />

        {course.trainer && (
          <section aria-labelledby="trainer" className="mt-16">
            <h2 id="trainer" className="text-3xl font-medium">{t('course.trainer')}</h2>
            <Card className="mt-4 flex gap-4">
              <div className="font-display grid size-16 shrink-0 place-items-center overflow-hidden rounded-full bg-brand-300 text-xl font-medium text-slate-950">
                {course.trainer.avatar_url ? <img src={course.trainer.avatar_url} alt="" className="size-full object-cover" /> : course.trainer.name[0]}
              </div>
              <div>
                <p className="font-bold">{course.trainer.name}</p>
                {course.trainer.specialization && <p className="text-sm font-medium text-brand-600 dark:text-brand-300">{course.trainer.specialization}</p>}
                {course.trainer.experience_years != null && <p className="text-sm text-slate-500">{t('course.experience', { count: course.trainer.experience_years })}</p>}
                {course.trainer.bio && <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{course.trainer.bio}</p>}
                {course.trainer.team_slug && (
                  <Link to={lp(`/trainers/${course.trainer.team_slug}`)} className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline dark:text-brand-300">
                    View trainer profile <ChevronRight aria-hidden="true" className="size-4" />
                  </Link>
                )}
              </div>
            </Card>
          </section>
        )}

        {reviews.length > 0 && (
          <section aria-labelledby="reviews" className="mt-16">
            <h2 id="reviews" className="text-3xl font-medium">{t('course.studentsSay')}</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {reviews.map((/** @type {any} */ r) => (
                <Card key={r.id}>
                  <Stars rating={r.rating} />
                  {r.body && <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">{r.body}</p>}
                  <p className="mt-3 text-xs text-slate-500">{r.author} · {formatDate(r.created_at)}</p>
                </Card>
              ))}
            </div>
          </section>
        )}
        {course.faqs?.length > 0 && (
          <section aria-labelledby="faq" className="mt-16">
            <h2 id="faq" className="text-3xl font-medium">{t('course.faq')}</h2>
            <div className="glass mt-6 divide-y divide-slate-900/[0.07] overflow-hidden rounded-card dark:divide-white/[0.07]">
              {course.faqs.map((/** @type {{ q: string, a: string }} */ f) => (
                <details key={f.q} className="group transition-colors open:bg-slate-900/[0.02] dark:open:bg-white/[0.03]">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-6 py-5 font-medium transition-colors hover:text-brand-700 dark:hover:text-brand-300 [&::-webkit-details-marker]:hidden">{f.q}<ChevronDown aria-hidden="true" className="size-4 shrink-0 text-slate-500 transition-transform group-open:rotate-180" /></summary>
                  <p className="whitespace-pre-line px-6 pb-5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{f.a}</p>
                </details>
              ))}
            </div>
          </section>
        )}

        <DemoForm slug={course.slug} />
      </article>

      <aside className="lg:sticky lg:top-24 lg:-mt-72 lg:self-start">
        <Card className="overflow-hidden p-2 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.6)]">
          <div className="overflow-hidden rounded-[16px]"><Cover src={course.cover_url} title={course.title} /></div>
          <div className="space-y-4 p-5">
            <div>
              <p className="flex flex-wrap items-baseline gap-x-3">
                <span className="font-display text-4xl font-medium">{formatINR(course.price_paise)}</span>
                {strike && <s className="text-lg text-slate-500" aria-label={`${t('course.originalPrice')} ${formatINR(strike)}`}>{formatINR(strike)}</s>}
              </p>
              {strike && <p className="mt-1 text-sm font-semibold text-emerald-700 dark:text-emerald-400">{t('course.save', { amount: formatINR(strike - course.price_paise) })}</p>}
              {emi && (
                <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400">
                  <CreditCard aria-hidden="true" className="size-4 text-brand-600 dark:text-brand-300" />
                  {emi.monthlyPaise ? t('course.emiNoCost', { amount: formatINR(emi.monthlyPaise) }) : t('course.emiAvailable')}
                </p>
              )}
            </div>
            {!batches.length && course.seats_left != null && <p className="text-sm font-semibold text-accent-700 dark:text-accent-400">{t('course.seatsLeft', { count: course.seats_left })}</p>}
            <Button to={`/checkout/course/${course.slug}`} size="lg" className="w-full">{t('common.enrollNow')}</Button>
            {course.brochure_url && /^https?:\/\//i.test(course.brochure_url) && (
              <a href={course.brochure_url} target="_blank" rel="noopener noreferrer" className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-slate-900/15 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-white/15 dark:text-slate-100 dark:hover:bg-white/[0.06]">
                <FileDown aria-hidden="true" className="size-4" />Download syllabus (PDF)
              </a>
            )}
            <a href="#demo" className="block text-center text-sm font-semibold text-brand-700 hover:underline dark:text-brand-300">{t('course.demoCta')}</a>
            <p className="text-center text-xs text-slate-500">{t('course.payNote')}</p>
            {batches.length > 0 && (
              <section aria-labelledby="batches" className="border-t border-slate-200 pt-4 dark:border-slate-800">
                <h2 id="batches" className="text-sm font-bold">{t('classes.batches')}</h2>
                <ul className="mt-2 space-y-2">
                  {batches.map((b) => (
                    <li key={b.id} className="rounded-2xl p-3.5 text-sm ring-1 ring-slate-900/10 transition-colors hover:ring-brand-500/50 dark:ring-white/10 dark:hover:ring-brand-300/40">
                      <p className="font-semibold">{b.name}</p>
                      <p className="text-slate-600 dark:text-slate-400">{t('classes.starts', { date: formatDateTime(b.starts_at, locale) })}</p>
                      {b.schedule && <p className="text-slate-600 dark:text-slate-400">{b.schedule}</p>}
                      <div className="mt-2 flex items-center justify-between gap-2">
                        {b.seats_left === 0 ? <span className="text-xs font-semibold text-slate-500">{t('classes.full')}</span>
                          : <span className="text-xs font-semibold text-accent-700 dark:text-accent-400">{b.seats_left != null && b.seats_left <= 10 ? t('classes.seatsLeft', { count: b.seats_left }) : t(`course.mode_${b.mode}`)}</span>}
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
      <div className="glass fixed inset-x-3 bottom-3 z-30 flex items-center justify-between gap-4 rounded-full py-2 pl-5 pr-2 lg:hidden">
        <span className="flex items-baseline gap-2"><span className="font-display text-xl font-medium">{formatINR(course.price_paise)}</span>{strike && <s className="text-sm text-slate-500">{formatINR(strike)}</s>}</span>
        <Button to={`/checkout/course/${course.slug}`}>{t('common.enrollNow')}</Button>
      </div>
    </div>
    </>
  );
}

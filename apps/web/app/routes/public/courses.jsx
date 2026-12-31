import { ArrowRight, Sparkles } from 'lucide-react';
import { Form, Link, useLoaderData, useSearchParams } from 'react-router';
import { COURSE_LEVELS } from '@tcs/shared';
import { CourseCard, PageHeader, Pagination } from '~/components/blocks';
import { Button } from '~/components/ui';
import { cn } from '~/lib/cn';
import { load } from '~/lib/loaders';
import { pageSeo } from '~/lib/seo';
import { useI18n } from '~/i18n';

const LEVEL_META = {
  beginner: { dot: 'bg-emerald-500', summary: 'AI Explorers — Digital essentials, Scratch, Python basics, web design, beginner data science & GenAI' },
  intermediate: { dot: 'bg-brand-500', summary: 'AI Innovators — Python engineering, DSA, Full Stack web, SQL analytics, Machine Learning & GenAI apps' },
  advanced: { dot: 'bg-amber-500', summary: 'AI Architects — Deep Learning, Computer Vision, RAG, Agentic AI, MLOps & AI Product Engineering' },
};

/** @param {any} args */
export const meta = (args) => pageSeo(args, 'courses.title', 'meta.courses');

/** @param {{ request: Request }} args */
export async function loader({ request }) {
  const url = new URL(request.url);
  const p = new URLSearchParams();
  for (const k of ['q', 'level', 'page', 'sort']) if (url.searchParams.get(k)) p.set(k, /** @type {string} */ (url.searchParams.get(k)));
  const isAllUnfiltered = !url.searchParams.get('level') && !url.searchParams.get('q');
  p.set('limit', isAllUnfiltered ? '60' : '12');
  return load(`/courses?${p}`);
}

export default function Courses() {
  const { data, meta } = useLoaderData();
  const [params, setParams] = useSearchParams();
  const { t, lp } = useI18n();
  const level = params.get('level') ?? '';
  const q = params.get('q') ?? '';
  const sort = params.get('sort') ?? '';
  const showGrouped = !level && !q && !sort && data.length > 0;
  const sortedData = sort === 'price_asc'
    ? [...data].sort((a, b) => Number(a.price_paise) - Number(b.price_paise))
    : sort === 'price_desc'
      ? [...data].sort((a, b) => Number(b.price_paise) - Number(a.price_paise))
      : data;

  const tab = (/** @type {string} */ l) => {
    const p = new URLSearchParams(params);
    p.delete('page');
    if (l) p.set('level', l); else p.delete('level');
    return `?${p}`;
  };

  const levels = COURSE_LEVELS.filter((l) => l !== 'all');

  return (
    <>
      <PageHeader photo="hero-class" title={t('courses.title')} intro={t('courses.intro')}>
        <Form method="get" role="search" className="mt-6 flex max-w-xl gap-2">
          {level && <input type="hidden" name="level" value={level} />}
          <label htmlFor="course-q" className="sr-only">{t('courses.searchLabel')}</label>
          <input id="course-q" name="q" defaultValue={q} placeholder={t('courses.searchLabel')}
            className="h-11 flex-1 rounded-lg border border-white/25 bg-white/95 px-4 text-sm text-slate-900 shadow-sm placeholder:text-slate-500" />
          <button className="h-11 rounded-lg bg-brand-500 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-600">{t('common.search')}</button>
        </Form>
      </PageHeader>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12">
        <nav aria-label={t('courses.filter')} className="mb-10 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            to={tab('')}
            preventScrollReset
            aria-current={level === '' ? 'page' : undefined}
            className={cn(
              'flex flex-col justify-between rounded-xl p-3.5 text-left ring-1 transition',
              level === ''
                ? 'bg-brand-700 text-white ring-brand-700 dark:bg-brand-300 dark:text-slate-950 dark:ring-brand-300'
                : 'bg-white text-slate-700 ring-slate-200/90 hover:ring-brand-300 dark:bg-slate-900/90 dark:text-slate-200 dark:ring-slate-800',
            )}
          >
            <span className="text-sm font-bold">{t('common.all')}</span>
            <span className={cn('mt-1 text-xs', level === '' ? 'text-slate-300 dark:text-slate-800' : 'text-slate-500')}>Browse every stage together</span>
          </Link>
          {levels.map((l) => {
            const active = level === l;
            const info = LEVEL_META[/** @type {keyof typeof LEVEL_META} */ (l)];
            return (
              <Link
                key={l}
                to={tab(l)}
                preventScrollReset
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex flex-col justify-between rounded-xl p-3.5 text-left ring-1 transition',
                  active
                    ? 'bg-brand-300 text-slate-950 ring-brand-300 shadow-sm'
                    : 'bg-white text-slate-700 ring-slate-200/90 hover:ring-brand-300 dark:bg-slate-900/90 dark:text-slate-200 dark:ring-slate-800',
                )}
              >
                <span className="flex items-center gap-2 text-sm font-bold">
                  <span aria-hidden="true" className={cn('size-2 rounded-full', active ? 'bg-white' : info?.dot)} />
                  {t(`level.${l}`)}
                </span>
                {info && <span className={cn('mt-1 line-clamp-1 text-xs', active ? 'text-brand-100' : 'text-slate-500 dark:text-slate-400')}>{info.summary}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="mb-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-brand-500/25 bg-brand-50/70 p-4 sm:px-6 dark:border-brand-400/20 dark:bg-brand-950/30">
          <div className="flex items-start gap-3 sm:items-center">
            <Sparkles aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-brand-700 sm:mt-0 dark:text-brand-300" />
            <p className="text-sm text-slate-700 dark:text-slate-200">
              <strong className="font-semibold text-slate-950 dark:text-white">Special Launch Fees:</strong>{' '}
              Beginner ₹999 <s className="text-xs text-slate-500">₹3,999</s> · Intermediate ₹1,999 <s className="text-xs text-slate-500">₹5,999</s> · Advanced ₹4,999 <s className="text-xs text-slate-500">₹9,999</s>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <select
              aria-label="Sort courses"
              value={sort}
              onChange={(e) => {
                const next = new URLSearchParams(params);
                if (e.target.value) next.set('sort', e.target.value); else next.delete('sort');
                setParams(next, { preventScrollReset: true });
              }}
              className="h-9 rounded-lg border border-slate-900/15 bg-white px-3 text-xs font-medium text-slate-700 dark:border-white/15 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value="">Sort: By Stage</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
            <Button to={lp('/programs')} size="sm" variant="secondary">Explore Pathways</Button>
          </div>
        </div>

        {showGrouped ? (
          <div className="space-y-14">
            {levels.map((l, idx) => {
              const items = data.filter((/** @type {any} */ c) => c.level === l).slice().sort((a, b) => String(a.title).localeCompare(String(b.title)));
              if (!items.length) return null;
              const info = LEVEL_META[/** @type {keyof typeof LEVEL_META} */ (l)];
              return (
                <section key={l} aria-labelledby={`level-${l}`}>
                  <div className="mb-6 flex flex-col justify-between gap-3 border-b border-slate-200/80 pb-4 sm:flex-row sm:items-end dark:border-slate-800">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="tabular-nums text-xs font-semibold text-slate-500">0{idx + 1}</span>
                        <span aria-hidden="true" className={cn('size-2 rounded-full', info?.dot)} />
                        <h2 id={`level-${l}`} className="text-xl font-extrabold tracking-tight sm:text-2xl">{t(`level.${l}`)}</h2>
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {t('common.courseCount', { count: items.length })}
                        </span>
                      </div>
                      {info && <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">{info.summary}</p>}
                    </div>
                    <Link to={tab(l)} className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-brand-600 hover:underline dark:text-brand-300">
                      Filter {t(`level.${l}`)} <ArrowRight aria-hidden="true" className="size-3.5" />
                    </Link>
                  </div>
                  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {items.map((/** @type {any} */ c) => <CourseCard key={c.id} course={c} />)}
                  </div>
                </section>
              );
            })}
          </div>
        ) : sortedData.length ? (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{sortedData.map((/** @type {any} */ c) => <CourseCard key={c.id} course={c} />)}</div>
            <Pagination meta={meta} />
          </>
        ) : (
          <p className="py-16 text-center text-slate-600 dark:text-slate-400">{t('courses.empty')}</p>
        )}
      </div>
    </>
  );
}

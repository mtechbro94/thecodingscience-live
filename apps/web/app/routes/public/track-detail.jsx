import { Link, useLoaderData } from 'react-router';
import { Check, ChevronRight, FileDown } from 'lucide-react';
import { Badge, Button, Card } from '~/components/ui';
import { CourseCard, PageHeader } from '~/components/blocks';
import { formatINR } from '~/lib/format';
import { load } from '~/lib/loaders';
import { seo } from '~/lib/seo';
import { useI18n } from '~/i18n';

/** @param {{ params: { slug: string }, request: Request }} args */
export async function loader({ params, request }) {
  return (await load(`/tracks/${params.slug}`)).data;
}

/** @param {{ data: any, location: { pathname: string } }} args */
export const meta = ({ data, location }) => (data ? seo({
  title: data.name,
  description: data.summary || data.description || `${data.name} — structured AI career track at The Coding Science.`,
  image: data.cover_url,
}) : []);

export default function TrackDetail() {
  const tr = useLoaderData();
  const { t, lp } = useI18n();
  return (
    <>
      <PageHeader photo="workshop" title={tr.name} intro={tr.summary}>
        {tr.badge && <Badge className="mt-5">{tr.badge}</Badge>}
        <nav aria-label={t('common.breadcrumb')} className="mt-6 text-sm text-slate-600 dark:text-slate-400"><Link to={lp('/programs')} className="hover:underline">{t('nav.programs')}</Link> / {tr.name}</nav>
      </PageHeader>
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="grid gap-10 lg:grid-cols-[1fr_340px]">
        <div>
          {tr.description && <p className="whitespace-pre-line text-slate-700 dark:text-slate-300">{tr.description}</p>}
          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            {tr.outcomes?.length > 0 && <Card><h2 className="font-bold">{t('track.achieve')}</h2><ul className="mt-3 space-y-2 text-sm">{tr.outcomes.map((/** @type {string} */ o) => <li key={o} className="flex gap-2"><Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400" strokeWidth={2.5} />{o}</li>)}</ul></Card>}
            {tr.requirements?.length > 0 && <Card><h2 className="font-bold">{t('track.before')}</h2><ul className="mt-3 space-y-2 text-sm">{tr.requirements.map((/** @type {string} */ o) => <li key={o} className="flex gap-2"><ChevronRight aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-600 dark:text-brand-300" />{o}</li>)}</ul></Card>}
          </div>
        </div>
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <Card className="space-y-4">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-extrabold">{formatINR(tr.price_paise)}</span>
                {tr.original_price_paise > tr.price_paise && <s className="text-slate-500">{formatINR(tr.original_price_paise)}</s>}
              </div>
              {tr.original_price_paise > tr.price_paise && (
                <p className="mt-1 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                  Save {formatINR(tr.original_price_paise - tr.price_paise)} ({Math.round(((tr.original_price_paise - tr.price_paise) / tr.original_price_paise) * 100)}% Off)
                </p>
              )}
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400">{t('common.courseCount', { count: tr.courses.length })}{tr.duration ? ` · ${tr.duration}` : ''}. {t('track.oneEnrollment')}</p>
            <Button to={`/checkout/career_track/${tr.slug}`} size="lg" className="w-full">{t('track.enroll')}</Button>
            {tr.brochure_url && /^https?:\/\//i.test(tr.brochure_url) && (
              <a href={tr.brochure_url} target="_blank" rel="noopener noreferrer" className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-slate-900/15 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-white/15 dark:text-slate-100 dark:hover:bg-white/[0.06]">
                <FileDown aria-hidden="true" className="size-4" />Download brochure (PDF)
              </a>
            )}
          </Card>
        </aside>
      </div>
      <h2 className="mt-14 text-2xl font-bold">{t('track.inTrack')}</h2>
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{tr.courses.map((/** @type {any} */ c) => <CourseCard key={c.id} course={c} />)}</div>
    </div>

      {/* Mobile: keep bundle price + enroll in reach while scrolling. */}
      <div className="glass fixed inset-x-3 bottom-3 z-30 flex items-center justify-between gap-4 rounded-full py-2 pl-5 pr-2 lg:hidden">
        <span className="flex items-baseline gap-2">
          <span className="font-display text-xl font-medium">{formatINR(tr.price_paise)}</span>
          {tr.original_price_paise > tr.price_paise && <s className="text-sm text-slate-500">{formatINR(tr.original_price_paise)}</s>}
        </span>
        <Button to={`/checkout/career_track/${tr.slug}`}>{t('track.enroll')}</Button>
      </div>
    </>
  );
}

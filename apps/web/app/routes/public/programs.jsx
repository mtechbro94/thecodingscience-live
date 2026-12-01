import { Link, useLoaderData } from 'react-router';
import { ChevronRight } from 'lucide-react';
import { Badge, Button, Card } from '~/components/ui';
import { PageHeader, TrackCard } from '~/components/blocks';
import { formatINR } from '~/lib/format';
import { loadOr } from '~/lib/loaders';
import { pageSeo } from '~/lib/seo';
import { useI18n, withLocale } from '~/i18n';

/** @param {any} args */
export const meta = (args) => pageSeo(args, 'programs.title', 'meta.programs');

/** @param {{ request: Request }} args */
export async function loader({ request }) {
  const [tracks, combos] = await Promise.all([loadOr(withLocale('/tracks', request), { data: [] }), loadOr(withLocale('/combos', request), { data: [] })]);
  return { tracks: tracks.data, combos: combos.data };
}

export default function Programs() {
  const { tracks, combos } = useLoaderData();
  const { t, lp } = useI18n();
  return (
    <>
      <PageHeader photo="ai-circuit" title={t('programs.title')} intro={t('programs.intro')} />
      <div className="mx-auto max-w-7xl space-y-14 px-4 py-10 sm:px-6">
        <section aria-labelledby="tracks">
          <h2 id="tracks" className="text-2xl font-bold">{t('programs.tracks')}</h2>
          {tracks.length ? <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{tracks.map((/** @type {any} */ tr) => <TrackCard key={tr.id} track={tr} />)}</div>
            : <p className="mt-4 text-slate-600 dark:text-slate-400">{t('programs.soon')}</p>}
        </section>
        {combos.length > 0 && (
          <section aria-labelledby="combos">
            <h2 id="combos" className="text-2xl font-bold">{t('programs.combos')}</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {combos.map((/** @type {any} */ c) => (
                <Card key={c.id} className="flex flex-col">
                  <div className="flex items-start justify-between gap-2"><h3 className="text-lg font-bold">{c.name}</h3>{c.badge && <Badge>{c.badge}</Badge>}</div>
                  {c.description && <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{c.description}</p>}
                  <ul className="mt-3 space-y-1 text-sm">{c.courses.map((/** @type {any} */ x) => <li key={x.id}><Link to={lp(`/courses/${x.slug}`)} className="inline-flex items-center gap-1.5 hover:text-brand-600"><ChevronRight aria-hidden="true" className="size-4 text-brand-600 dark:text-brand-300" />{x.title}</Link></li>)}</ul>
                  <div className="mt-auto flex items-center justify-between pt-5">
                    <span className="text-xl font-extrabold">{formatINR(c.price_paise)}</span>
                    <Button to={`/checkout/combo/${c.slug}`} size="sm">{t('common.enroll')}</Button>
                  </div>
                </Card>
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}

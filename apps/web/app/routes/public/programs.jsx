import { Link, useLoaderData } from 'react-router';
import { Badge, Button, Card } from '~/components/ui';
import { PageHeader, TrackCard } from '~/components/blocks';
import { formatINR } from '~/lib/format';
import { loadOr } from '~/lib/loaders';
import { seo } from '~/lib/seo';

export const meta = () => seo({ title: 'Career tracks and programs', path: '/programs', description: 'Bundled courses that take you from beginner to job-ready.' });

export async function loader() {
  const [tracks, combos] = await Promise.all([loadOr('/tracks', { data: [] }), loadOr('/combos', { data: [] })]);
  return { tracks: tracks.data, combos: combos.data };
}

export default function Programs() {
  const { tracks, combos } = useLoaderData();
  return (
    <>
      <PageHeader title="Career tracks and programs" intro="Save with bundles: one enrollment covers every course in the track." />
      <div className="mx-auto max-w-7xl space-y-14 px-4 py-10 sm:px-6">
        <section aria-labelledby="tracks">
          <h2 id="tracks" className="text-2xl font-bold">Career tracks</h2>
          {tracks.length ? <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{tracks.map((/** @type {any} */ t) => <TrackCard key={t.id} track={t} />)}</div>
            : <p className="mt-4 text-slate-600 dark:text-slate-400">New tracks are coming soon.</p>}
        </section>
        {combos.length > 0 && (
          <section aria-labelledby="combos">
            <h2 id="combos" className="text-2xl font-bold">Combo programs</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {combos.map((/** @type {any} */ c) => (
                <Card key={c.id} className="flex flex-col">
                  <div className="flex items-start justify-between gap-2"><h3 className="text-lg font-bold">{c.name}</h3>{c.badge && <Badge>{c.badge}</Badge>}</div>
                  {c.description && <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{c.description}</p>}
                  <ul className="mt-3 space-y-1 text-sm">{c.courses.map((/** @type {any} */ x) => <li key={x.id}><Link to={`/courses/${x.slug}`} className="hover:text-brand-600">• {x.title}</Link></li>)}</ul>
                  <div className="mt-auto flex items-center justify-between pt-5">
                    <span className="text-xl font-extrabold">{formatINR(c.price_paise)}</span>
                    <Button to={`/checkout/combo/${c.slug}`} size="sm">Enroll</Button>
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

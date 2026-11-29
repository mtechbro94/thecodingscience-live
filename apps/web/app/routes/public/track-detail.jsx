import { Link, useLoaderData } from 'react-router';
import { Badge, Button, Card } from '~/components/ui';
import { CourseCard } from '~/components/blocks';
import { formatINR } from '~/lib/format';
import { load } from '~/lib/loaders';
import { seo } from '~/lib/seo';

/** @param {{ params: { slug: string } }} args */
export async function loader({ params }) {
  return (await load(`/tracks/${params.slug}`)).data;
}

/** @param {{ data: any }} args */
export const meta = ({ data }) => (data ? seo({ title: data.name, description: data.summary, path: `/career-tracks/${data.slug}` }) : []);

export default function TrackDetail() {
  const t = useLoaderData();
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <nav aria-label="Breadcrumb" className="text-sm text-slate-500"><Link to="/programs" className="hover:underline">Programs</Link> / {t.name}</nav>
      <div className="mt-4 grid gap-10 lg:grid-cols-[1fr_340px]">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{t.name}</h1>
            {t.badge && <Badge>{t.badge}</Badge>}
          </div>
          {t.summary && <p className="mt-3 text-lg text-slate-600 dark:text-slate-400">{t.summary}</p>}
          {t.description && <p className="mt-6 whitespace-pre-line text-slate-700 dark:text-slate-300">{t.description}</p>}
          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            {t.outcomes?.length > 0 && <Card><h2 className="font-bold">What you'll achieve</h2><ul className="mt-3 space-y-2 text-sm">{t.outcomes.map((/** @type {string} */ o) => <li key={o}>✓ {o}</li>)}</ul></Card>}
            {t.requirements?.length > 0 && <Card><h2 className="font-bold">Before you start</h2><ul className="mt-3 space-y-2 text-sm">{t.requirements.map((/** @type {string} */ o) => <li key={o}>• {o}</li>)}</ul></Card>}
          </div>
        </div>
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <Card className="space-y-4">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold">{formatINR(t.price_paise)}</span>
              {t.original_price_paise > t.price_paise && <s className="text-slate-500">{formatINR(t.original_price_paise)}</s>}
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400">{t.courses.length} courses{t.duration ? ` · ${t.duration}` : ''}. One payment enrolls you in all of them.</p>
            <Button to={`/checkout/career_track/${t.slug}`} size="lg" className="w-full">Enroll in the track</Button>
          </Card>
        </aside>
      </div>
      <h2 className="mt-14 text-2xl font-bold">Courses in this track</h2>
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{t.courses.map((/** @type {any} */ c) => <CourseCard key={c.id} course={c} />)}</div>
    </div>
  );
}

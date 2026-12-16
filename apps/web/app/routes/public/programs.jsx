import { Link, useLoaderData } from 'react-router';
import { ChevronRight } from 'lucide-react';
import { Badge, Button, Card } from '~/components/ui';
import { PageHeader, TrackCard } from '~/components/blocks';
import { formatINR } from '~/lib/format';
import { loadOr } from '~/lib/loaders';
import { pageSeo } from '~/lib/seo';
import { useI18n } from '~/i18n';

const STAGE_GUIDE = [
  { level: 'Beginner', track: 'AI Explorers · 192 hrs', prerequisite: 'No prior coding needed (Class 6+)', focus: 'Digital essentials, Scratch coding, Python basics, responsive web dev, beginner data science & GenAI prompts.' },
  { level: 'Intermediate', track: 'AI Innovators · 288 hrs', prerequisite: 'AE-103 Python or placement test', focus: 'Python software engineering, DSA, Full Stack Web, SQL & Power BI analytics, Machine Learning & GenAI apps.' },
  { level: 'Advanced', track: 'AI Architects · 360 hrs', prerequisite: 'Strong coding, ML & API foundations', focus: 'Deep Learning, Computer Vision & Multimodal AI, LLM Engineering & RAG, Agentic AI, MLOps & AI Product launch.' },
];

/** @param {any} args */
export const meta = (args) => pageSeo(args, 'programs.title', 'meta.programs');

/** @param {{ request: Request }} args */
export async function loader({ request }) {
  const [tracks, combos] = await Promise.all([loadOr('/tracks', { data: [] }), loadOr('/combos', { data: [] })]);
  return { tracks: tracks.data, combos: combos.data };
}

export default function Programs() {
  const { tracks, combos } = useLoaderData();
  const { t, lp } = useI18n();
  return (
    <>
      <PageHeader accent="violet" title={t('programs.title')} intro={t('programs.intro')} />
      <div className="mx-auto max-w-7xl space-y-16 px-4 py-12 sm:px-6">
        <section aria-labelledby="tracks">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-600 dark:text-brand-400">Beginner → Intermediate → Advanced</p>
              <h2 id="tracks" className="mt-1.5 text-2xl font-extrabold tracking-tight">{t('programs.tracks')}</h2>
            </div>
            <Link to={lp('/courses')} className="text-sm font-semibold text-brand-600 hover:underline dark:text-brand-300">Browse individual courses →</Link>
          </div>
          {tracks.length ? <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{tracks.map((/** @type {any} */ tr) => <TrackCard key={tr.id} track={tr} />)}</div>
            : <p className="mt-4 text-slate-600 dark:text-slate-400">{t('programs.soon')}</p>}
        </section>

        <section aria-labelledby="level-guide" className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-8 dark:border-slate-800 dark:bg-slate-900/70">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-600 dark:text-brand-400">Quick comparison</p>
          <h2 id="level-guide" className="mt-1.5 text-xl font-extrabold tracking-tight sm:text-2xl">Which level fits where you are today?</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {STAGE_GUIDE.map((s, idx) => (
              <div key={s.level} className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-950/60">
                <div className="flex items-center justify-between gap-2">
                  <Badge tone={idx === 0 ? 'success' : idx === 1 ? 'brand' : 'warning'}>{s.level}</Badge>
                  <span className="tabular-nums text-xs font-semibold text-slate-400">Stage 0{idx + 1}</span>
                </div>
                <p className="mt-3 text-base font-bold">{s.track}</p>
                <p className="mt-1 text-xs font-semibold text-slate-500">Entry: {s.prerequisite}</p>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{s.focus}</p>
              </div>
            ))}
          </div>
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
                    <span className="tabular-nums text-xl font-extrabold">{formatINR(c.price_paise)}</span>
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

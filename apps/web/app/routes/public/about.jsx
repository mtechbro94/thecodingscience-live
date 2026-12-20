import { BadgeCheck, Briefcase, Hammer, Users } from 'lucide-react';
import { useLoaderData } from 'react-router';
import { Button } from '~/components/ui';
import { PageHeader, Photo, TeamGrid } from '~/components/blocks';
import { loadOr } from '~/lib/loaders';
import { pageSeo } from '~/lib/seo';
import { useI18n } from '~/i18n';

/** @param {any} args */
export const meta = (args) => pageSeo(args, 'about.metaTitle', 'meta.about');

export async function loader() {
  return (await loadOr('/team', { data: [] })).data;
}

const WHY_ICONS = [Hammer, Users, BadgeCheck, Briefcase];

export default function About() {
  const members = useLoaderData();
  const { t, lp } = useI18n();
  const WHY = /** @type {[string, string][]} */ (t('about.reasons', { returnObjects: true }));
  return (
    <>
      <PageHeader photo="workshop" title={t('about.title')} />
      <div className="mx-auto max-w-7xl space-y-28 px-4 py-20 sm:px-6 sm:py-28">
        <section className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_30rem]">
          <div className="reveal space-y-5 text-lg leading-relaxed text-slate-600 dark:text-slate-400">
            <h2 className="max-w-2xl text-2xl font-bold leading-tight tracking-tight text-slate-950 sm:text-3xl dark:text-white">{t('about.story')}</h2>
            <p className="pt-3">{t('about.p1')}</p>
            <p>{t('about.p2')}</p>
          </div>
          <div className="reveal overflow-hidden rounded-2xl"><Photo name="team-study" alt="" className="aspect-[4/3] w-full object-cover" /></div>
        </section>

        <section aria-labelledby="why">
          <h2 id="why" className="reveal text-2xl font-bold tracking-tight sm:text-3xl">{t('about.why')}</h2>
          <ol className="stagger mt-12 grid border-t border-slate-900/10 sm:grid-cols-2 dark:border-white/10">
            {WHY.map(([title, d], i) => {
              const Icon = WHY_ICONS[i] ?? Hammer;
              return (
                <li key={title} className="group flex gap-6 border-b border-slate-900/10 py-8 sm:pr-10 sm:[&:nth-child(odd)]:border-r sm:[&:nth-child(even)]:pl-10 dark:border-white/10">
                  <span className="font-display text-sm tabular-nums text-slate-500">0{i + 1}</span>
                  <div>
                    <Icon aria-hidden="true" className="size-5 text-brand-600 transition-transform duration-500 group-hover:-rotate-12 dark:text-brand-300" />
                    <h3 className="mt-5 text-2xl font-semibold">{title}</h3>
                    <p className="mt-2 max-w-md text-slate-600 dark:text-slate-400">{d}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        {members.length > 0 && (
          <section aria-labelledby="team">
            <h2 id="team" className="reveal text-2xl font-bold tracking-tight sm:text-3xl">{t('about.team')}</h2>
            <div className="mt-12"><TeamGrid members={members} /></div>
          </section>
        )}

        <section className="reveal relative isolate overflow-hidden rounded-2xl bg-brand-900 px-6 py-14 text-center text-white sm:py-20 dark:bg-slate-900 dark:ring-1 dark:ring-white/10">
          <Photo name="workshop" alt="" className="pointer-events-none absolute inset-0 -z-20 size-full object-cover opacity-35" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-brand-950/85 via-brand-900/75 to-slate-950/75" />
          <h2 className="mx-auto max-w-2xl text-2xl font-bold leading-tight tracking-tight sm:text-3xl">{t('about.ready')}</h2>
          <p className="mx-auto mt-5 max-w-lg text-brand-200">{t('about.readyBody')}</p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Button to={lp('/courses')} size="lg" variant="light">{t('about.viewCourses')}</Button>
            <Button to={lp('/contact')} size="lg" variant="outlineLight">{t('about.contactUs')}</Button>
          </div>
        </section>
      </div>
    </>
  );
}

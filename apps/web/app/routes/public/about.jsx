import { BadgeCheck, Briefcase, Hammer, Users } from 'lucide-react';
import { Button, Card } from '~/components/ui';
import { PageHeader, Photo } from '~/components/blocks';
import { pageSeo } from '~/lib/seo';
import { useI18n } from '~/i18n';

/** @param {any} args */
export const meta = (args) => pageSeo(args, 'about.metaTitle', 'meta.about');

// Text lives in the i18n dictionaries (en/hi); names stay as written.
const TEAM = [
  ['Aaqib Rashid Mir', 'about.roles.ceo', '/images/team/aaqib.webp'],
  ['Jaffar Hameed Bhat', 'about.roles.coo', '/images/team/jaffar.webp'],
];
const WHY_ICONS = [Hammer, Users, BadgeCheck, Briefcase];

export default function About() {
  const { t, lp } = useI18n();
  const WHY = /** @type {[string, string][]} */ (t('about.reasons', { returnObjects: true }));
  return (
    <>
      <PageHeader photo="team-study" title={t('about.title')} />
      <div className="mx-auto max-w-6xl space-y-20 px-4 py-12 sm:px-6 sm:py-16">
        <section className="reveal grid items-center gap-10 lg:grid-cols-2">
          <div className="space-y-4 text-lg leading-relaxed text-slate-700 dark:text-slate-300">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{t('about.story')}</h2>
            <p>{t('about.p1')}</p>
            <p>{t('about.p2')}</p>
          </div>
          <div className="grid grid-cols-5 gap-4">
            <Photo name="team-study" sizes="(min-width: 1024px) 30vw, 60vw" className="col-span-3 aspect-[3/4] w-full rounded-card shadow-lg" />
            <Photo name="workshop" sizes="(min-width: 1024px) 20vw, 40vw" className="col-span-2 mt-12 aspect-[3/4] w-full rounded-card shadow-lg" />
          </div>
        </section>
        <section aria-labelledby="why" className="reveal">
          <h2 id="why" className="text-2xl font-bold">{t('about.why')}</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            {WHY.map(([title, d], i) => {
              const Icon = WHY_ICONS[i] ?? Hammer;
              return (
                <Card key={title} className="flex gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-900/50 dark:text-brand-200"><Icon aria-hidden="true" className="size-5" /></span>
                  <div><h3 className="font-bold">{title}</h3><p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{d}</p></div>
                </Card>
              );
            })}
          </div>
        </section>
        <section aria-labelledby="team" className="reveal">
          <h2 id="team" className="text-2xl font-bold">{t('about.team')}</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:max-w-3xl">
            {TEAM.map(([name, role, photo]) => (
              <Card key={name} className="overflow-hidden p-0">
                <img src={photo} alt={name} loading="lazy" className="aspect-[4/3] w-full bg-slate-100 object-cover object-top dark:bg-slate-800" />
                <div className="p-5">
                  <p className="font-bold">{name}</p>
                  <p className="text-sm text-slate-500">{t(role)}</p>
                </div>
              </Card>
            ))}
          </div>
        </section>
        <section className="reveal rounded-card bg-brand-600 p-10 text-center text-white">
          <h2 className="text-2xl font-extrabold">{t('about.ready')}</h2>
          <p className="mt-2 text-brand-100">{t('about.readyBody')}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button to={lp('/courses')} variant="secondary">{t('about.viewCourses')}</Button>
            <Button to={lp('/contact')} className="bg-brand-800 hover:bg-brand-900">{t('about.contactUs')}</Button>
          </div>
        </section>
      </div>
    </>
  );
}

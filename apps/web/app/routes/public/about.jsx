import { Button, Card } from '~/components/ui';
import { PageHeader } from '~/components/blocks';
import { pageSeo } from '~/lib/seo';
import { useI18n } from '~/i18n';

/** @param {any} args */
export const meta = (args) => pageSeo(args, 'about.metaTitle', 'meta.about');

// Text lives in the i18n dictionaries (en/hi); names stay as written.
const TEAM = [
  ['Aaqib Rashid Mir', 'about.roles.ceo'],
  ['Jaffar Hameed Bhat', 'about.roles.coo'],
];

export default function About() {
  const { t, lp } = useI18n();
  const WHY = /** @type {[string, string][]} */ (t('about.reasons', { returnObjects: true }));
  return (
    <>
      <PageHeader title={t('about.title')} />
      <div className="mx-auto max-w-5xl space-y-16 px-4 py-12 sm:px-6">
        <section className="space-y-4 text-lg leading-relaxed text-slate-700 dark:text-slate-300">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{t('about.story')}</h2>
          <p>{t('about.p1')}</p>
          <p>{t('about.p2')}</p>
        </section>
        <section aria-labelledby="why">
          <h2 id="why" className="text-2xl font-bold">{t('about.why')}</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            {WHY.map(([title, d]) => <Card key={title}><h3 className="font-bold">{title}</h3><p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{d}</p></Card>)}
          </div>
        </section>
        <section aria-labelledby="team">
          <h2 id="team" className="text-2xl font-bold">{t('about.team')}</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {TEAM.map(([name, role]) => (
              <Card key={name} className="text-center">
                <div aria-hidden="true" className="mx-auto grid size-20 place-items-center rounded-full bg-brand-100 text-2xl font-extrabold text-brand-700 dark:bg-brand-900 dark:text-brand-200">
                  {name.split(' ').map((w) => w[0]).slice(0, 2).join('')}
                </div>
                <p className="mt-4 font-bold">{name}</p>
                <p className="text-sm text-slate-500">{t(role)}</p>
              </Card>
            ))}
          </div>
        </section>
        <section className="rounded-card bg-brand-600 p-10 text-center text-white">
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

import { Award, BookOpen, GraduationCap } from 'lucide-react';
import { Link, useLoaderData } from 'react-router';
import { Badge, Button, Card } from '~/components/ui';
import { CourseCard, PageHeader } from '~/components/blocks';
import { trainerInitials } from '~/components/blocks/TeamGrid.jsx';
import { load } from '~/lib/loaders';
import { seo } from '~/lib/seo';
import { useI18n } from '~/i18n';

/** @param {{ params: { slug: string } }} args */
export async function loader({ params }) {
  return (await load(`/trainers/${params.slug}`)).data;
}

/** @param {{ data: any }} args */
export const meta = ({ data }) =>
  data ? seo({
    title: data.name,
    description: data.specialization || data.bio || `${data.name} — Mentor at The Coding Science`,
    image: data.photo_url,
  }) : [];

export default function TrainerDetail() {
  const tr = useLoaderData();
  const { lp } = useI18n();
  const skills = tr.expertise ?? [];

  return (
    <>
      <PageHeader photo="team-study" title={tr.name} intro={tr.specialization || undefined}>
        <nav aria-label="Breadcrumb" className="mt-6 text-sm text-brand-200">
          <Link to={lp('/about')} className="hover:underline">About</Link> / {tr.name}
        </nav>
      </PageHeader>

      <div className="mx-auto max-w-6xl space-y-12 px-4 py-12 sm:px-6">
        <Card className="grid items-start gap-8 p-6 sm:p-8 md:grid-cols-[192px_1fr]">
          <div className="mx-auto size-44 shrink-0 overflow-hidden rounded-full bg-slate-900 shadow-sm ring-4 ring-brand-50 md:mx-0 dark:ring-brand-900/40">
            {tr.photo_url
              ? <img src={tr.photo_url} alt={tr.name} className="size-full scale-[1.03] object-cover object-center" />
              : <div aria-hidden="true" className="grid size-full place-items-center bg-gradient-to-br from-brand-700 to-brand-900 text-5xl font-extrabold tracking-wide text-white/90">{trainerInitials(tr.name)}</div>}
          </div>

          <div className="flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight">{tr.name}</h2>
                {tr.specialization && (
                  <p className="mt-1 text-base font-semibold text-brand-600 dark:text-brand-300">{tr.specialization}</p>
                )}
              </div>

              {(tr.experience_years != null || tr.education) && (
                <div className="flex flex-wrap gap-4 text-sm text-slate-600 dark:text-slate-400">
                  {tr.experience_years != null && (
                    <span className="inline-flex items-center gap-1.5">
                      <Award aria-hidden="true" className="size-4 text-brand-600 dark:text-brand-300" />
                      {tr.experience_years}+ years of experience
                    </span>
                  )}
                  {tr.education && (
                    <span className="inline-flex items-center gap-1.5">
                      <GraduationCap aria-hidden="true" className="size-4 text-brand-600 dark:text-brand-300" />
                      {tr.education}
                    </span>
                  )}
                </div>
              )}

              {tr.bio && (
                <p className="whitespace-pre-line leading-relaxed text-slate-700 dark:text-slate-300">{tr.bio}</p>
              )}

              {skills.length > 0 && (
                <div className="pt-2">
                  <p className="text-sm font-bold text-slate-900 dark:text-white">Areas of expertise</p>
                  <ul className="mt-2.5 flex flex-wrap gap-2">
                    {skills.map((/** @type {string} */ skill) => (
                      <li key={skill}><Badge tone="neutral">{skill}</Badge></li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-3 border-t border-slate-200 pt-5 dark:border-slate-800">
              <Button to={lp('/courses')}>Explore courses</Button>
              <Button to={lp('/contact')} variant="secondary">Ask a question</Button>
            </div>
          </div>
        </Card>

        {tr.courses?.length > 0 && (
          <section aria-labelledby="trainer-courses">
            <h2 id="trainer-courses" className="flex items-center gap-2 text-2xl font-bold">
              <BookOpen aria-hidden="true" className="size-5 text-brand-600 dark:text-brand-300" />
              Courses taught by {tr.name}
            </h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {tr.courses.map((/** @type {any} */ c) => <CourseCard key={c.id} course={c} />)}
            </div>
          </section>
        )}
      </div>
    </>
  );
}

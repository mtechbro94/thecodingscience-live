import { useState } from 'react';
import { Award, CheckCircle2, Clock, Code2, Cpu, ExternalLink, Globe2, GraduationCap, ShieldCheck, Users } from 'lucide-react';
import { useLoaderData } from 'react-router';
import { trainerApplicationSchema } from '@tcs/shared';
import { Alert, Badge, Button, Card, Input, Textarea } from '~/components/ui';
import { PageHeader } from '~/components/blocks';
import { useApiForm } from '~/features/auth/useApiForm';
import { MediaInput } from '~/components/dash/MediaInput';
import { api } from '~/lib/api';
import { loadOr } from '~/lib/loaders';
import { pageSeo } from '~/lib/seo';
import { safeHttpUrl } from '~/lib/format';
import { useI18n } from '~/i18n';

const TRAINER_FORM_URL = 'https://forms.gle/fPDYHY587haevqnX9';

const SKILL_TRACKS = [
  {
    icon: Code2,
    title: 'Coding & CS Foundations',
    summary: 'Ideal for mentoring Beginner-level learners and first-time coders in AI Explorers.',
    skills: ['Python Programming', 'C / C++', 'Data Structures & Algorithms', 'Computer Fundamentals', 'SQL & Databases', 'Git & GitHub'],
  },
  {
    icon: Cpu,
    title: 'AI, Data Science & ML',
    summary: 'Guide Intermediate and Advanced cohorts through hands-on data science and AI projects.',
    skills: ['Machine Learning', 'Deep Learning (PyTorch / TF)', 'Generative AI & LLMs', 'AI Agents & RAG', 'Pandas, NumPy & Visualisation', 'Power BI & Excel'],
  },
  {
    icon: ShieldCheck,
    title: 'Web, Cloud & Cybersecurity',
    summary: 'Teach modern engineering, deployment and security practices.',
    skills: ['Full Stack Web (React / Node)', 'Django / FastAPI', 'DevOps & Docker', 'System Design', 'Networking Fundamentals', 'Cybersecurity & Ethical Hacking'],
  },
];

const BENEFITS = [
  { icon: Users, title: 'Shape J&K’s next builders', body: 'Mentor learners across Jammu & Kashmir in small, high-interaction Beginner, Intermediate, and Advanced cohorts.' },
  { icon: Clock, title: 'Flexible live schedules', body: 'Teach evening or weekend batches (part-time or full-time) alongside your engineering or academic work.' },
  { icon: Award, title: 'Project-first teaching', body: 'Focus on real coding, labs and student capstones rather than rote textbook slides.' },
];

const EXPECTATIONS = [
  'Strong practical grasp of at least one track above (real projects, teaching or industry experience).',
  'Ability to explain technical concepts clearly and patiently — from first-time Beginner learners to Advanced builders.',
  'Commitment to live doubt-solving, code reviews and guiding students to complete weekly projects.',
  'Reliable internet connection and a quiet setup for delivering live interactive sessions.',
];

/** @param {any} args */
export const meta = (args) => pageSeo(args, 'careers.title', 'meta.careers');

/** @param {{ request: Request }} args */
export async function loader({ request }) {
  return (await loadOr('/careers/positions', { data: [] })).data;
}

/** @param {{ position: any, onDone: () => void }} props */
function ApplyForm({ position, onDone }) {
  const { t } = useI18n();
  const [done, setDone] = useState('');
  const { form, onSubmit, formError, fieldError, submitting } = useApiForm(trainerApplicationSchema, async (values) => {
    const res = await api(`/careers/positions/${position.id}/applications`, { body: values });
    setDone(res.data.message);
  });
  if (done) return <Alert tone="success" className="mt-4">{done}</Alert>;
  return (
    <form onSubmit={onSubmit} noValidate className="mt-5 grid gap-4 border-t border-slate-200 pt-5 sm:grid-cols-2 dark:border-slate-800">
      {formError && <Alert tone="danger" className="sm:col-span-2">{formError}</Alert>}
      <Input label={t('common.name')} autoComplete="name" error={fieldError('name')} {...form.register('name')} />
      <Input label={t('common.email')} type="email" autoComplete="email" error={fieldError('email')} {...form.register('email')} />
      <Input label={t('common.phone')} type="tel" error={fieldError('phone')} {...form.register('phone')} />
      <Input label={t('careers.experience')} type="number" min={0} error={fieldError('experienceYears')} {...form.register('experienceYears')} />
      <Input label={t('careers.education')} error={fieldError('education')} {...form.register('education')} />
      <Input label={t('careers.portfolio')} error={fieldError('portfolioUrl')} {...form.register('portfolioUrl')} />
      <Input label={t('careers.expertise')} placeholder={t('careers.expertiseHint')} className="sm:col-span-2" error={fieldError('expertise')} {...form.register('expertise')} />
      <Textarea label={t('careers.coverLetter')} className="sm:col-span-2" error={fieldError('coverLetter')} {...form.register('coverLetter')} />
      <div className="sm:col-span-2">
        <MediaInput label={t('common.resume')} purpose="resume" hint={t('common.resumeHint')} error={fieldError('resumeMediaId')}
          onChange={(m) => form.setValue('resumeMediaId', m?.id)} />
      </div>
      <div className="flex gap-3 sm:col-span-2">
        <Button type="submit" disabled={submitting}>{submitting ? t('common.sending') : t('common.submitApplication')}</Button>
        <Button variant="ghost" onClick={onDone}>{t('common.cancel')}</Button>
      </div>
    </form>
  );
}

export default function Careers() {
  const positions = useLoaderData();
  const { t } = useI18n();
  const [open, setOpen] = useState(/** @type {number | null} */ (null));

  return (
    <>
      <PageHeader photo="mentor" title={t('careers.title')} intro={t('careers.intro')}>
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <a
            href={TRAINER_FORM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 items-center gap-2 rounded-lg bg-brand-700 px-6 text-base font-semibold text-white transition hover:bg-brand-800 dark:bg-brand-300 dark:text-slate-950"
          >
            Apply as a Trainer <ExternalLink aria-hidden="true" className="size-4" />
          </a>
          <span className="text-sm text-slate-600 dark:text-slate-400">Part-time &amp; full-time mentor roles · J&amp;K &amp; Remote</span>
        </div>
      </PageHeader>

      <div className="mx-auto max-w-6xl space-y-14 px-4 py-12 sm:px-6">
        <section aria-labelledby="hiring-overview" className="grid gap-6 md:grid-cols-3">
          <h2 id="hiring-overview" className="sr-only">Why teach with The Coding Science</h2>
          {BENEFITS.map(({ icon: Icon, title, body }) => (
            <Card key={title} className="flex flex-col gap-3">
              <span className="grid size-11 place-items-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-900/50 dark:text-brand-200">
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <h3 className="text-lg font-bold">{title}</h3>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">{body}</p>
            </Card>
          ))}
        </section>

        <section aria-labelledby="skills-required">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-300">Skills required</p>
            <h2 id="skills-required" className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">Domains &amp; skills we are hiring for</h2>
            <p className="mt-2 text-slate-600 dark:text-slate-400">
              You don’t need to teach everything — pick the area where you have strong hands-on depth and love helping learners build real projects.
            </p>
          </div>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {SKILL_TRACKS.map(({ icon: Icon, title, summary, skills }) => (
              <Card key={title} className="flex flex-col">
                <div className="flex items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-900/50 dark:text-brand-200">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <h3 className="text-lg font-bold">{title}</h3>
                </div>
                <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">{summary}</p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {skills.map((skill) => (
                    <li key={skill}><Badge tone="neutral">{skill}</Badge></li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        </section>

        <section aria-labelledby="what-we-look-for" className="grid gap-8 rounded-card border border-slate-200 bg-white p-6 sm:p-8 lg:grid-cols-[1.2fr_1fr] lg:items-center dark:border-slate-800 dark:bg-slate-900">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold text-brand-600 dark:text-brand-300">
              <GraduationCap aria-hidden="true" className="size-4" /> What makes a great TCS trainer
            </p>
            <h2 id="what-we-look-for" className="mt-2 text-2xl font-extrabold tracking-tight">Teaching mindset &amp; expectations</h2>
            <ul className="mt-5 space-y-3">
              {EXPECTATIONS.map((item) => (
                <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl bg-brand-50/80 p-6 ring-1 ring-brand-100 dark:bg-brand-900/20 dark:ring-brand-900/40">
            <Badge>Hiring For Trainers</Badge>
            <h3 className="mt-3 text-xl font-bold">Ready to mentor with us?</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Fill out our short trainer application form with your skills, experience, and preferred teaching track. Our HR team reviews every submission and reaches out for a quick demo session.
            </p>
            <a
              href={TRAINER_FORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand-300 px-5 text-sm font-semibold text-slate-950 transition hover:bg-brand-200"
            >
              Apply Now <ExternalLink aria-hidden="true" className="size-4" />
            </a>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <Globe2 aria-hidden="true" className="size-3.5" />
              HR desk: <a href="tel:+917889899153" className="font-semibold text-brand-600 hover:underline dark:text-brand-300">+91 788 989 9153</a>
            </p>
          </div>
        </section>

        {positions.length > 0 && (
          <section aria-labelledby="open-roles" className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 id="open-roles" className="text-2xl font-extrabold tracking-tight">Current trainer openings</h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Click Apply on any role to submit your details via our trainer application form.</p>
              </div>
            </div>
            <div className="space-y-4">
              {positions.map((/** @type {any} */ p) => (
                <Card key={p.id}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-bold">{p.title}</h3>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {p.employment_type && <Badge>{p.employment_type}</Badge>}
                        {p.location && <Badge tone="neutral">{p.location}</Badge>}
                        {p.min_experience != null && <Badge tone="neutral">{t('careers.years', { count: p.min_experience })}</Badge>}
                      </div>
                    </div>
                    {safeHttpUrl(p.application_url)
                      ? (
                        <a
                          href={safeHttpUrl(p.application_url) ?? '#'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-brand-300 px-4 text-sm font-semibold text-slate-950 transition hover:bg-brand-200"
                        >
                          {t('common.apply')} <ExternalLink aria-hidden="true" className="size-3.5" />
                        </a>
                      )
                      : open !== p.id && <Button size="sm" onClick={() => setOpen(p.id)}>{t('common.apply')}</Button>}
                  </div>
                  {p.description && <p className="mt-3 whitespace-pre-line text-sm text-slate-600 dark:text-slate-400">{p.description}</p>}
                  {p.expertise_required && <p className="mt-3 text-sm"><span className="font-semibold">{t('careers.lookingFor')}</span> {p.expertise_required}</p>}
                  {p.stipend_info && <p className="mt-1 text-sm"><span className="font-semibold">{t('careers.pay')}</span> {p.stipend_info}</p>}
                  {open === p.id && <ApplyForm position={p} onDone={() => setOpen(null)} />}
                </Card>
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}

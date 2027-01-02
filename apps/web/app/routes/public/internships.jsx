import { useState } from 'react';
import { Award, CheckCircle2, Code2, ExternalLink, Globe2, GraduationCap, Users } from 'lucide-react';
import { useLoaderData } from 'react-router';
import { internshipApplicationSchema } from '@tcs/shared';
import { Alert, Badge, Button, Card, Input, Textarea } from '~/components/ui';
import { PageHeader } from '~/components/blocks';
import { useApiForm } from '~/features/auth/useApiForm';
import { MediaInput } from '~/components/dash/MediaInput';
import { api } from '~/lib/api';
import { loadOr } from '~/lib/loaders';
import { pageSeo } from '~/lib/seo';
import { safeHttpUrl } from '~/lib/format';
import { useI18n } from '~/i18n';

const INTERNSHIP_FORM_URL = 'https://forms.gle/qqKmY5Gfhtvt8j9j6';

const HIGHLIGHTS = [
  {
    icon: Code2,
    title: 'Ship real AI & software systems',
    body: 'Work directly on production Generative AI, RAG, Agentic, Data, and Full Stack codebases — never toy assignments.',
  },
  {
    icon: Users,
    title: 'Weekly PR reviews & mentorship',
    body: 'Pair with practicing engineers across Jammu & Kashmir through architecture feedback, debugging labs, and code reviews.',
  },
  {
    icon: Award,
    title: 'QR-verified Internship Certificate',
    body: 'Graduate with deployed portfolio work, a live demo presentation, and an official verifiable Internship Completion Certificate.',
  },
];

const EXPECTATIONS = [
  'Consistent coding or analytical practice — bring curiosity, Git discipline, and willingness to take feedback.',
  'Ability to build, test, and explain your own implementation clearly during weekly mentor reviews.',
  'Commitment of 12–15 hours per week across live check-ins, sprint builds, and final capstone demos.',
  'Strong performers receive priority consideration for engineering roles and live product teams.',
];

const CERT_TIERS = [
  {
    duration: '1 Month',
    price: '₹199',
    tag: 'Starter',
    summary: 'Ideal for quick hands-on project exposure and skill validation.',
    perks: [
      '100% Free live training & mentorship',
      'Official QR-verified Completion Certificate',
      'Project submission & review',
    ],
  },
  {
    duration: '2 Months',
    price: '₹299',
    tag: 'Standard',
    summary: 'Build deeper practical fluency across guided sprints and code reviews.',
    perks: [
      '100% Free live training & mentorship',
      'Official QR-verified Completion Certificate',
      'GitHub portfolio project review',
    ],
  },
  {
    duration: '4 Months',
    price: '₹499',
    tag: 'Recommended',
    summary: 'Great for college credits, major projects, and stronger job readiness.',
    perks: [
      '100% Free live training & mentorship',
      'Official QR-verified Completion Certificate',
      'Personalized Letter of Recommendation (LOR)',
    ],
  },
  {
    duration: '6 Months',
    price: '₹999',
    tag: 'Best Value',
    popular: true,
    summary: 'Complete career launchpad with flexible dates and full placement support.',
    perks: [
      '100% Free live training & mentorship',
      'Official QR-verified Completion Certificate',
      'Personalized Letter of Recommendation (LOR)',
      'Placement Assistance & Interview Prep',
      'Portfolio & ATS Resume Building',
      'Customized internship start/end dates',
    ],
  },
];

/** @param {any} args */
export const meta = (args) => pageSeo(args, 'internships.title', 'meta.internships');

export async function loader() {
  return (await loadOr('/internships?category=industrial', { data: [] })).data;
}

/** @param {{ internship: any, onDone: () => void }} props */
function ApplyForm({ internship, onDone }) {
  const { t } = useI18n();
  const [done, setDone] = useState('');
  const { form, onSubmit, formError, fieldError, submitting } = useApiForm(internshipApplicationSchema, async (values) => {
    const res = await api(`/internships/${internship.id}/applications`, { body: values });
    setDone(res.data.message);
  });
  if (done) return <Alert tone="success" className="mt-4">{done} <button type="button" className="underline" onClick={onDone}>{t('common.close')}</button></Alert>;
  return (
    <form onSubmit={onSubmit} noValidate className="mt-5 grid gap-4 border-t border-slate-200 pt-5 sm:grid-cols-2 dark:border-slate-800">
      {formError && <Alert tone="danger" className="sm:col-span-2">{formError}</Alert>}
      <Input label={t('common.name')} autoComplete="name" error={fieldError('name')} {...form.register('name')} />
      <Input label={t('common.email')} type="email" autoComplete="email" error={fieldError('email')} {...form.register('email')} />
      <Input label={t('common.phone')} type="tel" autoComplete="tel" error={fieldError('phone')} {...form.register('phone')} />
      <Input label={t('internships.college')} error={fieldError('college')} {...form.register('college')} />
      <Input label={t('internships.github')} placeholder="https://github.com/…" error={fieldError('github')} {...form.register('github')} />
      <Input label={t('internships.linkedin')} placeholder="https://linkedin.com/in/…" error={fieldError('linkedin')} {...form.register('linkedin')} />
      <Textarea label={t('internships.fit')} className="sm:col-span-2" error={fieldError('coverLetter')} {...form.register('coverLetter')} />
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

export default function Internships() {
  const items = useLoaderData();
  const [open, setOpen] = useState(/** @type {number | null} */ (null));
  const { t } = useI18n();

  return (
    <>
      <PageHeader photo="ai-circuit" title={t('internships.title')} intro={t('internships.intro')}>
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <a
            href={INTERNSHIP_FORM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 items-center gap-2 rounded-lg bg-brand-700 px-6 text-base font-semibold text-white transition hover:bg-brand-800 dark:bg-brand-300 dark:text-slate-950"
          >
            Apply for Industrial Training <ExternalLink aria-hidden="true" className="size-4" />
          </a>
          <span className="text-sm text-slate-200">100% Free Training &amp; Mentorship · Nominal fee only for Certificates (from ₹199)</span>
        </div>
      </PageHeader>

      <div className="mx-auto max-w-6xl space-y-14 px-4 py-12 sm:px-6">
        <section aria-labelledby="internship-highlights" className="grid gap-6 md:grid-cols-3">
          <h2 id="internship-highlights" className="sr-only">Why intern with The Coding Science</h2>
          {HIGHLIGHTS.map(({ icon: Icon, title, body }) => (
            <Card key={title} className="flex flex-col gap-3">
              <span className="grid size-11 place-items-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-900/50 dark:text-brand-200">
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <h3 className="text-lg font-bold">{title}</h3>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">{body}</p>
            </Card>
          ))}
        </section>

        <section aria-labelledby="free-training-tiers" className="rounded-2xl border border-brand-500/25 bg-brand-50/60 p-6 sm:p-8 dark:border-brand-400/20 dark:bg-brand-950/25">
          <div className="max-w-3xl">
            <Badge tone="success">100% Free Training &amp; Mentorship</Badge>
            <h2 id="free-training-tiers" className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
              Zero Tuition Fee — Pay Only for Official Certification
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              All 6 industrial training &amp; internship tracks are completely <strong>free to attend and learn</strong>.
              A nominal fee applies only if you choose an official QR-verified Certificate, Letter of Recommendation (LOR),
              or career placement support based on your duration:
            </p>
          </div>

          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CERT_TIERS.map((tier) => (
              <Card
                key={tier.duration}
                className={tier.popular ? 'flex flex-col border-brand-600 ring-2 ring-brand-500/25 dark:border-brand-400' : 'flex flex-col'}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-base font-bold">{tier.duration}</span>
                  <Badge tone={tier.popular ? 'brand' : 'neutral'}>{tier.tag}</Badge>
                </div>
                <div className="mt-3 flex items-baseline gap-1.5">
                  <span className="text-3xl font-extrabold text-brand-700 dark:text-brand-300">{tier.price}</span>
                  <span className="text-xs font-medium text-slate-500">only · Certificate fee</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{tier.summary}</p>
                <ul className="mt-4 flex-1 space-y-2 border-t border-slate-900/10 pt-4 text-xs text-slate-700 dark:border-white/10 dark:text-slate-300">
                  {tier.perks.map((perk) => (
                    <li key={perk} className="flex items-start gap-2">
                      <CheckCircle2 aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
                <a
                  href={INTERNSHIP_FORM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-brand-700 px-4 text-xs font-semibold text-white transition hover:bg-brand-800 dark:bg-brand-300 dark:text-slate-950"
                >
                  Apply ({tier.duration}) <ExternalLink aria-hidden="true" className="size-3.5" />
                </a>
              </Card>
            ))}
          </div>
        </section>

        <section aria-labelledby="open-internships" className="space-y-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-300">Open tracks</p>
              <h2 id="open-internships" className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">Available Industrial Training Tracks</h2>
            </div>
            <Badge tone="brand">{items.length} Specialized Tracks · 8–12 Weeks</Badge>
          </div>

          {items.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2">
              {items.map((/** @type {any} */ i) => (
                <Card key={i.id} className="flex flex-col">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="text-xl font-bold">{i.title}</h3>
                        <div className="mt-2 flex flex-wrap gap-2">
                          <Badge>{t('internships.industrial')}</Badge>
                          {i.duration && <Badge tone="neutral">{i.duration}</Badge>}
                        </div>
                      </div>
                      {safeHttpUrl(i.external_form_url) ? (
                        <a
                          href={safeHttpUrl(i.external_form_url) ?? '#'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-brand-700 px-4 text-sm font-semibold text-white transition hover:bg-brand-800 dark:bg-brand-300 dark:text-slate-950"
                        >
                          {t('common.apply')} <ExternalLink aria-hidden="true" className="size-3.5" />
                        </a>
                      ) : (
                        open !== i.id && <Button size="sm" onClick={() => setOpen(i.id)}>{t('common.apply')}</Button>
                      )}
                    </div>
                    {i.description && <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-400">{i.description}</p>}
                    {i.skills?.length > 0 && (
                      <ul className="mt-4 flex flex-wrap gap-1.5 pt-1">
                        {i.skills.map((/** @type {string} */ skill) => (
                          <li key={skill}><Badge tone="neutral">{skill}</Badge></li>
                        ))}
                      </ul>
                    )}
                    {!i.external_form_url && open === i.id && <ApplyForm internship={i} onDone={() => setOpen(null)} />}
                  </Card>
                ))}
            </div>
          ) : (
            <p className="py-12 text-center text-slate-600 dark:text-slate-400">{t('internships.empty')}</p>
          )}
        </section>

        <section aria-labelledby="internship-expectations" className="grid gap-8 rounded-card border border-slate-200 bg-white p-6 sm:p-8 lg:grid-cols-[1.2fr_1fr] lg:items-center dark:border-slate-800 dark:bg-slate-900">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold text-brand-600 dark:text-brand-300">
              <GraduationCap aria-hidden="true" className="size-4" /> Who should apply
            </p>
            <h2 id="internship-expectations" className="mt-2 text-2xl font-extrabold tracking-tight">How the internship works</h2>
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
            <Badge>Applications Open</Badge>
            <h3 className="mt-3 text-xl font-bold">Ready to build with our team?</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Pick your track — Generative AI, Full Stack with AI, LLMs &amp; RAG, Data Analytics, Data Science with Python, or Agentic AI — and submit your details in the application form.
            </p>
            <a
              href={INTERNSHIP_FORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand-700 px-5 text-sm font-semibold text-white transition hover:bg-brand-800 dark:bg-brand-300 dark:text-slate-950"
            >
              Apply Now <ExternalLink aria-hidden="true" className="size-4" />
            </a>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <Globe2 aria-hidden="true" className="size-3.5" />
              HR desk: <a href="tel:+917889899153" className="font-semibold text-brand-600 hover:underline dark:text-brand-300">+91 788 989 9153</a>
            </p>
          </div>
        </section>
      </div>
    </>
  );
}

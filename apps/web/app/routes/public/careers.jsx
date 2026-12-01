import { useState } from 'react';
import { useLoaderData } from 'react-router';
import { trainerApplicationSchema } from '@tcs/shared';
import { Alert, Badge, Button, Card, Input, Textarea } from '~/components/ui';
import { PageHeader } from '~/components/blocks';
import { useApiForm } from '~/features/auth/useApiForm';
import { MediaInput } from '~/components/dash/MediaInput';
import { api } from '~/lib/api';
import { loadOr } from '~/lib/loaders';
import { pageSeo } from '~/lib/seo';
import { useI18n, withLocale } from '~/i18n';

/** @param {any} args */
export const meta = (args) => pageSeo(args, 'careers.title', 'meta.careers');

/** @param {{ request: Request }} args */
export async function loader({ request }) {
  return (await loadOr(withLocale('/careers/positions', request), { data: [] })).data;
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
      <PageHeader photo="mentor" title={t('careers.title')} intro={t('careers.intro')} />
      <div className="mx-auto max-w-5xl space-y-5 px-4 py-10 sm:px-6">
        {positions.map((/** @type {any} */ p) => (
          <Card key={p.id}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">{p.title}</h2>
                <div className="mt-2 flex flex-wrap gap-2">
                  {p.employment_type && <Badge>{p.employment_type}</Badge>}
                  {p.location && <Badge tone="neutral">{p.location}</Badge>}
                  {p.min_experience != null && <Badge tone="neutral">{t('careers.years', { count: p.min_experience })}</Badge>}
                </div>
              </div>
              {p.application_url
                ? <a href={p.application_url} target="_blank" rel="noopener noreferrer" className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white">{t('common.apply')}</a>
                : open !== p.id && <Button size="sm" onClick={() => setOpen(p.id)}>{t('common.apply')}</Button>}
            </div>
            {p.description && <p className="mt-3 whitespace-pre-line text-sm text-slate-600 dark:text-slate-400">{p.description}</p>}
            {p.expertise_required && <p className="mt-3 text-sm"><span className="font-semibold">{t('careers.lookingFor')}</span> {p.expertise_required}</p>}
            {p.stipend_info && <p className="mt-1 text-sm"><span className="font-semibold">{t('careers.pay')}</span> {p.stipend_info}</p>}
            {open === p.id && <ApplyForm position={p} onDone={() => setOpen(null)} />}
          </Card>
        ))}
        {!positions.length && <p className="py-12 text-center text-slate-600 dark:text-slate-400">{t('careers.empty')}</p>}
      </div>
    </>
  );
}

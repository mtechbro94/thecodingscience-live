import { useState } from 'react';
import { Link, useLoaderData, useSearchParams } from 'react-router';
import { internshipApplicationSchema } from '@tcs/shared';
import { Alert, Badge, Button, Card, Input, Textarea } from '~/components/ui';
import { PageHeader } from '~/components/blocks';
import { useApiForm } from '~/features/auth/useApiForm';
import { MediaInput } from '~/components/dash/MediaInput';
import { api } from '~/lib/api';
import { cn } from '~/lib/cn';
import { loadOr } from '~/lib/loaders';
import { pageSeo } from '~/lib/seo';
import { useI18n, withLocale } from '~/i18n';

/** @param {any} args */
export const meta = (args) => pageSeo(args, 'internships.title', 'meta.internships');

/** @param {{ request: Request }} args */
export async function loader({ request }) {
  const category = new URL(request.url).searchParams.get('category');
  const q = category === 'teaching' || category === 'industrial' ? `?category=${category}` : '';
  return (await loadOr(withLocale(`/internships${q}`, request), { data: [] })).data;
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
  const [params] = useSearchParams();
  const [open, setOpen] = useState(/** @type {number | null} */ (null));
  const { t } = useI18n();
  const category = params.get('category') ?? '';
  return (
    <>
      <PageHeader photo="workshop" title={t('internships.title')} intro={t('internships.intro')} />
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <nav aria-label={t('internships.type')} className="mb-8 flex gap-2">
          {[['', t('common.all')], ['teaching', t('internships.teaching')], ['industrial', t('internships.industrial')]].map(([v, l]) => (
            <Link key={v} to={v ? `?category=${v}` : '?'} preventScrollReset aria-current={category === v ? 'page' : undefined}
              className={cn('rounded-full px-4 py-1.5 text-sm font-semibold ring-1', category === v ? 'bg-brand-600 text-white ring-brand-600' : 'bg-white ring-slate-200 dark:bg-slate-900 dark:ring-slate-700')}>{l}</Link>
          ))}
        </nav>
        <div className="space-y-5">
          {items.map((/** @type {any} */ i) => (
            <Card key={i.id}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold">{i.title}</h2>
                  <div className="mt-2 flex flex-wrap gap-2"><Badge>{i.category === 'teaching' ? t('internships.teaching') : t('internships.industrial')}</Badge>{i.duration && <Badge tone="neutral">{i.duration}</Badge>}</div>
                </div>
                {i.external_form_url
                  ? <a href={i.external_form_url} target="_blank" rel="noopener noreferrer" className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white">{t('common.apply')}</a>
                  : open !== i.id && <Button size="sm" onClick={() => setOpen(i.id)}>{t('common.apply')}</Button>}
              </div>
              {i.description && <p className="mt-3 whitespace-pre-line text-sm text-slate-600 dark:text-slate-400">{i.description}</p>}
              {i.skills?.length > 0 && <p className="mt-3 text-sm"><span className="font-semibold">{t('internships.skills')}</span> {i.skills.join(', ')}</p>}
              {open === i.id && <ApplyForm internship={i} onDone={() => setOpen(null)} />}
            </Card>
          ))}
          {!items.length && <p className="py-12 text-center text-slate-600 dark:text-slate-400">{t('internships.empty')}</p>}
        </div>
      </div>
    </>
  );
}

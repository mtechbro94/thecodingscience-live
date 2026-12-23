import { useEffect, useState } from 'react';
import { Mail, MapPin, Phone } from 'lucide-react';
import { useLoaderData, useSearchParams } from 'react-router';
import { contactSchema } from '@tcs/shared';
import { Alert, Button, Card, Input, Textarea } from '~/components/ui';
import { PageHeader } from '~/components/blocks';
import { useApiForm } from '~/features/auth/useApiForm';
import { api } from '~/lib/api';
import { loadOr } from '~/lib/loaders';
import { pageSeo } from '~/lib/seo';
import { useI18n } from '~/i18n';

/** @param {any} args */
export const meta = (args) => pageSeo(args, 'contact.metaTitle', 'meta.contact');

export async function loader() {
  return (await loadOr('/settings/public', { data: {} })).data;
}

/**
 * Normalize `contact_phone` into labeled desk groups (supports structured array, string array, or comma-separated string).
 * @param {unknown} value
 * @returns {{ label: string, hint?: string, numbers: string[], email?: string }[]}
 */
function phoneGroups(value) {
  if (Array.isArray(value) && value.length > 0 && typeof value[0] === 'object' && value[0] !== null) {
    return value
      .map((g) => ({
        label: String(g.label ?? ''),
        hint: g.hint ? String(g.hint) : undefined,
        numbers: (Array.isArray(g.numbers) ? g.numbers : []).map((/** @type {unknown} */ n) => String(n ?? '').trim()).filter(Boolean),
        email: g.email ? String(g.email).trim() : undefined,
      }))
      .filter((g) => g.numbers.length > 0 || Boolean(g.email));
  }
  const flat = (Array.isArray(value) ? value : String(value ?? '').split(','))
    .map((p) => String(p ?? '').trim())
    .filter(Boolean);
  return flat.length ? [{ label: '', numbers: flat }] : [];
}

export default function Contact() {
  const settings = useLoaderData();
  const [searchParams] = useSearchParams();
  const initialSubject = searchParams.get('subject') ?? '';
  const { t } = useI18n();
  const [done, setDone] = useState('');
  const { form, onSubmit, formError, fieldError, submitting } = useApiForm(contactSchema, async (values) => {
    const res = await api('/contact', { body: values });
    setDone(res.data.message);
    form.reset();
  });

  useEffect(() => {
    if (initialSubject) form.setValue('subject', initialSubject);
  }, [initialSubject, form]);

  const groups = phoneGroups(settings.contact_phone);

  return (
    <>
      <PageHeader photo="team-study" title={t('contact.title')} intro={t('contact.intro')} />
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_340px]">
        <Card>
          {done && <Alert tone="success" className="mb-5">{done}</Alert>}
          <form onSubmit={onSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
            {formError && <Alert tone="danger" className="sm:col-span-2">{formError}</Alert>}
            <Input label={t('contact.name')} autoComplete="name" error={fieldError('name')} {...form.register('name')} />
            <Input label={t('common.email')} type="email" autoComplete="email" error={fieldError('email')} {...form.register('email')} />
            <Input label={t('contact.phone')} type="tel" autoComplete="tel" error={fieldError('phone')} {...form.register('phone')} />
            <Input label={t('contact.subject')} error={fieldError('subject')} {...form.register('subject')} />
            <Textarea label={t('contact.message')} className="sm:col-span-2" error={fieldError('message')} {...form.register('message')} />
            <div className="sm:col-span-2"><Button type="submit" disabled={submitting}>{submitting ? t('common.sending') : t('contact.send')}</Button></div>
          </form>
        </Card>
        <aside className="space-y-4">
          {settings.contact_email && (
            <Card>
              <p className="flex items-center gap-2 text-sm font-semibold text-slate-500">
                <Mail aria-hidden="true" className="size-4 text-brand-600 dark:text-brand-300" />
                {t('common.email')}
              </p>
              <a href={`mailto:${settings.contact_email}`} className="mt-1.5 block break-all font-semibold text-brand-600 hover:underline dark:text-brand-300">
                {settings.contact_email}
              </a>
            </Card>
          )}
          {groups.length > 0 && (
            <Card>
              <p className="flex items-center gap-2 text-sm font-semibold text-slate-500">
                <Phone aria-hidden="true" className="size-4 text-brand-600 dark:text-brand-300" />
                {t('common.phone')}
              </p>
              <div className="mt-3 divide-y divide-slate-200 dark:divide-slate-800">
                {groups.map((g, i) => (
                  <div key={g.label || i} className={i > 0 ? 'pt-3.5 mt-3.5' : ''}>
                    {g.label && <p className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">{g.label}</p>}
                    {g.hint && <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{g.hint}</p>}
                    <div className="mt-1.5 space-y-1">
                      {g.numbers.map((p) => (
                        <a key={p} href={`tel:${p.replace(/[^+\d]/g, '')}`} className="block font-semibold text-brand-600 hover:underline dark:text-brand-300">
                          {p}
                        </a>
                      ))}
                      {g.email && (
                        <a href={`mailto:${g.email}`} className="inline-flex items-center gap-1.5 break-all text-sm font-medium text-slate-700 hover:text-brand-700 hover:underline dark:text-slate-300 dark:hover:text-brand-300">
                          <Mail aria-hidden="true" className="size-3.5 shrink-0 text-brand-600 dark:text-brand-300" />
                          {g.email}
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
          {settings.address && (
            <Card>
              <p className="flex items-center gap-2 text-sm font-semibold text-slate-500">
                <MapPin aria-hidden="true" className="size-4 text-brand-600 dark:text-brand-300" />
                {t('contact.address')}
              </p>
              <p className="mt-1.5">{settings.address}</p>
            </Card>
          )}
        </aside>
      </div>
    </>
  );
}

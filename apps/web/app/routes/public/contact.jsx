import { useState } from 'react';
import { useLoaderData } from 'react-router';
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

export default function Contact() {
  const settings = useLoaderData();
  const { t } = useI18n();
  const [done, setDone] = useState('');
  const { form, onSubmit, formError, fieldError, submitting } = useApiForm(contactSchema, async (values) => {
    const res = await api('/contact', { body: values });
    setDone(res.data.message);
    form.reset();
  });

  return (
    <>
      <PageHeader photo="mentor" title={t('contact.title')} intro={t('contact.intro')} />
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_320px]">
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
          {settings.contact_email && <Card><p className="text-sm font-semibold text-slate-500">{t('common.email')}</p><a href={`mailto:${settings.contact_email}`} className="mt-1 block break-all font-semibold text-brand-600">{settings.contact_email}</a></Card>}
          {settings.contact_phone && <Card><p className="text-sm font-semibold text-slate-500">{t('common.phone')}</p><a href={`tel:${settings.contact_phone}`} className="mt-1 block font-semibold text-brand-600">{settings.contact_phone}</a></Card>}
          {settings.address && <Card><p className="text-sm font-semibold text-slate-500">{t('contact.address')}</p><p className="mt-1">{settings.address}</p></Card>}
        </aside>
      </div>
    </>
  );
}

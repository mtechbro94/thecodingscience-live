import { profileSchema } from '@tcs/shared';
import { Alert, Button, Card, Input } from '~/components/ui';
import { DashHeader, DataState } from '~/components/dash';
import { MediaInput } from '~/components/dash/MediaInput';
import { mutate, useApi } from '~/features/dash/useApi';
import { useApiForm } from '~/features/auth/useApiForm';
import { useState } from 'react';
import { useRevalidator } from 'react-router';
import { useI18n } from '~/i18n';

/** Profile settings (name, phone, language) for every role. */
export default function Profile() {
  const { t } = useI18n();
  const { data, loading, error, reload } = useApi('/me/profile');
  return (
    <>
      <DashHeader title={t('dash.profile.title')} />
      <DataState loading={loading} error={error} onRetry={reload} empty={!data}>
        {data ? <ProfileForm profile={/** @type {any} */ (data)} /> : null}
      </DataState>
    </>
  );
}

/** @param {{ profile: { email: string, name: string, phone: string | null, role: string, locale: string, avatar_url: string | null } }} props */
function ProfileForm({ profile }) {
  const user = profile;
  const { t } = useI18n();
  const revalidator = useRevalidator();
  const [saved, setSaved] = useState(false);
  const { form, onSubmit, formError, fieldError, submitting } = useApiForm(profileSchema, async (values) => {
    setSaved(false);
    await mutate('/me/profile', 'PATCH', values);
    setSaved(true);
    // The student area's language comes from the profile, so reload the layout when it changes.
    if (values.locale !== user.locale) { user.locale = values.locale; void revalidator.revalidate(); }
  }, { name: user.name, phone: user.phone ?? '', locale: user.locale === 'hi' ? 'hi' : 'en' });
  return (
    <>
      <Card className="max-w-xl">
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          {formError && <Alert tone="danger">{formError}</Alert>}
          {saved && <Alert tone="success">{t('dash.profile.saved')}</Alert>}
          <MediaInput label={t('dash.profile.photo')} purpose="avatar" url={user.avatar_url} hint={t('dash.profile.photoHint')}
            onChange={async (m) => { setSaved(false); await mutate('/me/avatar', 'POST', { mediaId: m?.id ?? null }); setSaved(true); }} />
          <Input label={t('dash.profile.email')} value={user.email} disabled hint={user.role === 'student' ? t('dash.profile.google') : undefined} readOnly />
          <Input label={t('dash.profile.name')} autoComplete="name" error={fieldError('name')} {...form.register('name')} />
          <Input label={t('dash.profile.phone')} type="tel" autoComplete="tel" error={fieldError('phone')} {...form.register('phone')} />
          <div className="space-y-1.5">
            <label htmlFor="locale" className="block text-sm font-medium text-slate-700 dark:text-slate-300">{t('dash.profile.language')}</label>
            <select id="locale" {...form.register('locale')} className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900">
              <option value="en">English</option>
              <option value="hi">हिन्दी (Hindi)</option>
            </select>
          </div>
          <Button type="submit" disabled={submitting}>{t('dash.profile.save')}</Button>
        </form>
      </Card>
    </>
  );
}

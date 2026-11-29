import { profileSchema } from '@tcs/shared';
import { Alert, Button, Card, Input } from '~/components/ui';
import { DashHeader, DataState } from '~/components/dash';
import { MediaInput } from '~/components/dash/MediaInput';
import { mutate, useApi } from '~/features/dash/useApi';
import { useApiForm } from '~/features/auth/useApiForm';
import { useState } from 'react';

/** Profile settings (name, phone, language) for every role. */
export default function Profile() {
  const { data, loading, error, reload } = useApi('/me/profile');
  return (
    <>
      <DashHeader title="Profile" />
      <DataState loading={loading} error={error} onRetry={reload} empty={!data}>
        {data ? <ProfileForm profile={/** @type {any} */ (data)} /> : null}
      </DataState>
    </>
  );
}

/** @param {{ profile: { email: string, name: string, phone: string | null, role: string, locale: string, avatar_url: string | null } }} props */
function ProfileForm({ profile }) {
  const user = profile;
  const [saved, setSaved] = useState(false);
  const { form, onSubmit, formError, fieldError, submitting } = useApiForm(profileSchema, async (values) => {
    setSaved(false);
    await mutate('/me/profile', 'PATCH', values);
    setSaved(true);
  }, { name: user.name, phone: user.phone ?? '', locale: user.locale === 'hi' ? 'hi' : 'en' });
  return (
    <>
      <Card className="max-w-xl">
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          {formError && <Alert tone="danger">{formError}</Alert>}
          {saved && <Alert tone="success">Profile saved.</Alert>}
          <MediaInput label="Photo" purpose="avatar" url={user.avatar_url} hint="A square JPG, PNG or WebP, up to 2 MB."
            onChange={async (m) => { setSaved(false); await mutate('/me/avatar', 'POST', { mediaId: m?.id ?? null }); setSaved(true); }} />
          <Input label="Email" value={user.email} disabled hint={user.role === 'student' ? 'Linked to your Google account.' : undefined} readOnly />
          <Input label="Name" autoComplete="name" error={fieldError('name')} {...form.register('name')} />
          <Input label="Phone" type="tel" autoComplete="tel" error={fieldError('phone')} {...form.register('phone')} />
          <div className="space-y-1.5">
            <label htmlFor="locale" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Language</label>
            <select id="locale" {...form.register('locale')} className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900">
              <option value="en">English</option>
              <option value="hi">हिन्दी (Hindi)</option>
            </select>
          </div>
          <Button type="submit" disabled={submitting}>Save changes</Button>
        </form>
      </Card>
    </>
  );
}

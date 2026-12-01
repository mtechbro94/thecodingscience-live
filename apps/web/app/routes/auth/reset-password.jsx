import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { resetPasswordSchema } from '@tcs/shared';
import { Alert, Button, Input } from '~/components/ui';
import { useApiForm } from '~/features/auth/useApiForm';
import { api } from '~/lib/api';
import { seo } from '~/lib/seo';

export const meta = () => [...seo({ title: 'Choose a new password', path: '/reset-password' }), { name: 'robots', content: 'noindex' }];

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get('token') ?? '';
  const [done, setDone] = useState('');
  const { form, onSubmit, formError, fieldError, submitting } = useApiForm(
    resetPasswordSchema,
    async (values) => {
      const res = await api('/auth/reset-password', { body: values });
      setDone(res.data.message);
    },
    { token },
  );

  if (!token) return <Alert tone="danger">This reset link is incomplete. Request a new one from <Link to="/forgot-password" className="underline">Forgot password</Link>.</Alert>;

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <h1 className="text-2xl font-extrabold">Choose a new password</h1>
      {done ? (
        <Alert tone="success">{done} <Link to="/login/trainer" className="font-semibold underline">Sign in</Link></Alert>
      ) : (
        <>
          {(formError || fieldError('token')) && <Alert tone="danger">{formError || fieldError('token')}</Alert>}
          <input type="hidden" {...form.register('token')} />
          <Input label="New password" type="password" autoComplete="new-password" hint="At least 8 characters" error={fieldError('password')} {...form.register('password')} />
          <Button type="submit" className="w-full" disabled={submitting}>{submitting ? 'Saving…' : 'Save password'}</Button>
        </>
      )}
    </form>
  );
}

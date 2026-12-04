import { useState } from 'react';
import { Link } from 'react-router';
import { forgotPasswordSchema } from '@tcs/shared';
import { Alert, Button, Input } from '~/components/ui';
import { useApiForm } from '~/features/auth/useApiForm';
import { api } from '~/lib/api';
import { seo } from '~/lib/seo';

export const meta = () => seo({
  title: 'Forgot password',
  description: 'Request a secure password reset link for your The Coding Science trainer or staff account.',
  path: '/forgot-password',
});

export default function ForgotPassword() {
  const [done, setDone] = useState('');
  const { form, onSubmit, formError, fieldError, submitting } = useApiForm(forgotPasswordSchema, async (values) => {
    const res = await api('/auth/forgot-password', { body: values });
    setDone(res.data.message);
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold">Reset your password</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">For trainer and admin accounts. Students sign in with Google.</p>
      </div>
      {done ? <Alert tone="success">{done}</Alert> : (
        <>
          {formError && <Alert tone="danger">{formError}</Alert>}
          <Input label="Email" type="email" autoComplete="email" error={fieldError('email')} {...form.register('email')} />
          <Button type="submit" className="w-full" disabled={submitting}>{submitting ? 'Sending…' : 'Send reset link'}</Button>
        </>
      )}
      <p className="text-center text-sm"><Link to="/login/trainer" className="font-semibold text-brand-600 hover:underline">Back to sign in</Link></p>
    </form>
  );
}

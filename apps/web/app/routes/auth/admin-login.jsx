import { Link, useNavigate, useSearchParams } from 'react-router';
import { passwordLoginSchema } from '@tcs/shared';
import { Alert, Button, Input } from '~/components/ui';
import { useApiForm } from '~/features/auth/useApiForm';
import { api } from '~/lib/api';
import { seo } from '~/lib/seo';

export const meta = () => [...seo({ title: 'Admin sign in', path: '/login/admin' }), { name: 'robots', content: 'noindex' }];

export default function AdminLogin() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { form, onSubmit, formError, fieldError, submitting } = useApiForm(passwordLoginSchema, async (values) => {
    await api('/auth/admin/login', { body: values });
    const next = params.get('next');
    navigate(next && /^\/admin(\/|$)/.test(next) ? next : '/admin', { replace: true });
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <h1 className="text-2xl font-extrabold">Admin sign in</h1>
      {formError && <Alert tone="danger">{formError}</Alert>}
      <Input label="Email" type="email" autoComplete="username" error={fieldError('email')} {...form.register('email')} />
      <Input label="Password" type="password" autoComplete="current-password" error={fieldError('password')} {...form.register('password')} />
      <Button type="submit" className="w-full" disabled={submitting}>{submitting ? 'Signing in…' : 'Sign in'}</Button>
      <p className="text-center text-sm"><Link to="/forgot-password" className="font-semibold text-brand-600 hover:underline">Forgot your password?</Link></p>
    </form>
  );
}

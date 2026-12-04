import { Shield } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { passwordLoginSchema } from '@tcs/shared';
import { Alert, Badge, Button, Input, PasswordInput } from '~/components/ui';
import { redirectIfSignedIn, safeNextForRole } from '~/features/auth/session';
import { useApiForm } from '~/features/auth/useApiForm';
import { api } from '~/lib/api';
import { seo } from '~/lib/seo';

export const meta = () => seo({
  title: 'Admin sign in',
  description: 'Restricted administrator portal for managing The Coding Science courses, enrollments, payments, and team settings.',
  path: '/login/admin',
  noindex: true,
});

/** @param {{ request: Request }} args */
export async function clientLoader({ request }) {
  return redirectIfSignedIn(request);
}

export default function AdminLogin() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { form, onSubmit, formError, fieldError, submitting } = useApiForm(passwordLoginSchema, async (values) => {
    await api('/auth/admin/login', { body: values });
    navigate(safeNextForRole(params.get('next'), 'admin'), { replace: true });
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <div>
        <Badge className="inline-flex items-center gap-1.5">
          <Shield aria-hidden="true" className="size-3.5" /> Admin Portal
        </Badge>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight">Admin sign in</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Restricted to platform administrators.</p>
      </div>
      {formError && <Alert tone="danger">{formError}</Alert>}
      <Input label="Email" type="email" autoComplete="username" placeholder="admin@thecodingscience.com" error={fieldError('email')} {...form.register('email')} />
      <PasswordInput label="Password" autoComplete="current-password" error={fieldError('password')} {...form.register('password')} />
      <Button type="submit" className="w-full" disabled={submitting}>{submitting ? 'Signing in…' : 'Sign in'}</Button>
      <div className="flex items-center justify-between border-t border-slate-200 pt-4 text-xs dark:border-slate-800">
        <Link to="/forgot-password" className="font-semibold text-brand-600 hover:underline dark:text-brand-300">Forgot your password?</Link>
        <Link to="/login" className="text-slate-500 hover:text-slate-700 hover:underline dark:text-slate-400 dark:hover:text-slate-200">← Student &amp; Trainer login</Link>
      </div>
    </form>
  );
}

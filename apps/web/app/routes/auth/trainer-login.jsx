import { useState } from 'react';
import { MailCheck } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { otpVerifySchema, passwordLoginSchema } from '@tcs/shared';
import { Alert, Button, Input, PasswordInput } from '~/components/ui';
import { redirectIfSignedIn, safeNextForRole } from '~/features/auth/session';
import { useApiForm } from '~/features/auth/useApiForm';
import { api } from '~/lib/api';
import { seo } from '~/lib/seo';
import { RoleTabs } from './login.jsx';

export const meta = () => seo({
  title: 'Trainer sign in',
  description: 'Sign in to The Coding Science Trainer Portal to manage cohorts, live classes, recordings, and student learning resources.',
  path: '/login/trainer',
});

/** @param {{ request: Request }} args */
export async function clientLoader({ request }) {
  return redirectIfSignedIn(request);
}

export default function TrainerLogin() {
  const [step, setStep] = useState(/** @type {'password' | 'otp'} */ ('password'));
  const [email, setEmail] = useState('');
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get('next');

  const pw = useApiForm(passwordLoginSchema, async (values) => {
    await api('/auth/trainer/login', { body: values });
    setEmail(values.email);
    setStep('otp');
  });
  const otp = useApiForm(otpVerifySchema, async (values) => {
    try {
      await api('/auth/trainer/verify-otp', { body: values });
      navigate(safeNextForRole(next, 'trainer'), { replace: true });
    } catch (err) {
      // A spent code ends the pending login; go back to the password step.
      if (/** @type {any} */ (err).status === 401) setStep('password');
      throw err;
    }
  });

  if (step === 'otp') {
    return (
      <form onSubmit={otp.onSubmit} noValidate className="space-y-5">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-300">
          <MailCheck aria-hidden="true" className="size-4" /> Step 2 of 2 · Email Verification
        </div>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Check your email</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            We sent a 6-digit login code to <strong className="text-slate-900 dark:text-white">{email}</strong>. It expires in 10 minutes.
          </p>
        </div>
        {otp.formError && <Alert tone="danger">{otp.formError}</Alert>}
        <Input
          label="6-digit login code"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          placeholder="000000"
          className="[&_input]:text-center [&_input]:font-mono [&_input]:text-lg [&_input]:tracking-[0.35em]"
          autoFocus
          error={otp.fieldError('code')}
          {...otp.form.register('code')}
        />
        <Button type="submit" className="w-full" disabled={otp.submitting}>{otp.submitting ? 'Verifying…' : 'Verify and sign in'}</Button>
        <button type="button" className="w-full text-sm font-semibold text-brand-600 hover:underline dark:text-brand-300" onClick={() => setStep('password')}>
          Back or use a different account
        </button>
      </form>
    );
  }

  return (
    <div className="space-y-6">
      <RoleTabs active="trainer" next={next} />

      <form onSubmit={pw.onSubmit} noValidate className="space-y-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-300">Step 1 of 2 · Credentials</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight">Trainer sign in</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Enter your password, then confirm the 6-digit code sent to your email.</p>
        </div>
        {step === 'password' && otp.formError && <Alert tone="danger">{otp.formError}</Alert>}
        {pw.formError && <Alert tone="danger">{pw.formError}</Alert>}
        <Input label="Email" type="email" autoComplete="email" placeholder="you@example.com" error={pw.fieldError('email')} {...pw.form.register('email')} />
        <PasswordInput label="Password" autoComplete="current-password" error={pw.fieldError('password')} {...pw.form.register('password')} />
        <Button type="submit" className="w-full" disabled={pw.submitting}>{pw.submitting ? 'Sending verification code…' : 'Continue'}</Button>
        <div className="flex items-center justify-between border-t border-slate-200 pt-4 text-xs dark:border-slate-800">
          <Link to="/forgot-password" className="font-semibold text-brand-600 hover:underline dark:text-brand-300">Forgot your password?</Link>
          <Link to="/login/admin" className="text-slate-500 hover:text-slate-700 hover:underline dark:text-slate-400 dark:hover:text-slate-200">Admin portal</Link>
        </div>
      </form>
    </div>
  );
}

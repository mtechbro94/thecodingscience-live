import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { otpVerifySchema, passwordLoginSchema } from '@tcs/shared';
import { Alert, Button, Input } from '~/components/ui';
import { useApiForm } from '~/features/auth/useApiForm';
import { api } from '~/lib/api';
import { seo } from '~/lib/seo';

export const meta = () => seo({ title: 'Trainer sign in', path: '/login/trainer' });

function safeNext(/** @type {string | null} */ next, fallback = '/trainer') {
  return next && /^\/(?!\/)/.test(next) ? next : fallback;
}

export default function TrainerLogin() {
  const [step, setStep] = useState(/** @type {'password' | 'otp'} */ ('password'));
  const [email, setEmail] = useState('');
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const pw = useApiForm(passwordLoginSchema, async (values) => {
    await api('/auth/trainer/login', { body: values });
    setEmail(values.email);
    setStep('otp');
  });
  const otp = useApiForm(otpVerifySchema, async (values) => {
    try {
      await api('/auth/trainer/verify-otp', { body: values });
      navigate(safeNext(params.get('next')), { replace: true });
    } catch (err) {
      // A spent code ends the pending login; go back to the password step.
      if (/** @type {any} */ (err).status === 401) setStep('password');
      throw err;
    }
  });

  if (step === 'otp') {
    return (
      <form onSubmit={otp.onSubmit} noValidate className="space-y-5">
        <div>
          <h1 className="text-2xl font-extrabold">Check your email</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">We sent a 6-digit code to <strong>{email}</strong>. It expires in 10 minutes.</p>
        </div>
        {otp.formError && <Alert tone="danger">{otp.formError}</Alert>}
        <Input label="Login code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} autoFocus
          error={otp.fieldError('code')} {...otp.form.register('code')} />
        <Button type="submit" className="w-full" disabled={otp.submitting}>{otp.submitting ? 'Verifying…' : 'Verify and sign in'}</Button>
        <button type="button" className="w-full text-sm font-semibold text-brand-600 hover:underline" onClick={() => setStep('password')}>
          Use a different account
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={pw.onSubmit} noValidate className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold">Trainer sign in</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Enter your password, then the code we email you.</p>
      </div>
      {step === 'password' && otp.formError && <Alert tone="danger">{otp.formError}</Alert>}
      {pw.formError && <Alert tone="danger">{pw.formError}</Alert>}
      <Input label="Email" type="email" autoComplete="email" error={pw.fieldError('email')} {...pw.form.register('email')} />
      <Input label="Password" type="password" autoComplete="current-password" error={pw.fieldError('password')} {...pw.form.register('password')} />
      <Button type="submit" className="w-full" disabled={pw.submitting}>{pw.submitting ? 'Sending code…' : 'Continue'}</Button>
      <p className="text-center text-sm"><Link to="/forgot-password" className="font-semibold text-brand-600 hover:underline">Forgot your password?</Link></p>
    </form>
  );
}

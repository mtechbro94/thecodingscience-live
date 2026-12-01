import { redirect, useSearchParams } from 'react-router';
import { Alert } from '~/components/ui';
import { apiUrl } from '~/lib/api';
import { seo } from '~/lib/seo';

export const meta = () => seo({ title: 'Log in', path: '/login' });

/** Legacy /login?role=admin and ?role=trainer go to their dedicated pages. @param {{ request: Request }} args */
export function loader({ request }) {
  const role = new URL(request.url).searchParams.get('role');
  if (role === 'admin') throw redirect('/login/admin', 301);
  if (role === 'trainer') throw redirect('/login/trainer', 301);
  return null;
}

export default function StudentLogin() {
  const [params] = useSearchParams();
  const error = params.get('error');
  const next = params.get('next');
  const href = apiUrl(`/auth/google${next ? `?next=${encodeURIComponent(next)}` : ''}`);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">Welcome back</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Students sign in with their Google account.</p>
      </div>
      {error && <Alert tone="danger">{error}</Alert>}
      <a
        href={href}
        className="flex h-12 w-full items-center justify-center gap-3 rounded-xl bg-white font-semibold text-slate-800 ring-1 ring-slate-300 transition hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-100 dark:ring-slate-700"
      >
        <svg aria-hidden="true" viewBox="0 0 48 48" className="size-5">
          <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
          <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
          <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
          <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
        </svg>
        Continue with Google
      </a>
      <p className="text-center text-sm text-slate-600 dark:text-slate-400">
        Trainer? <a href="/login/trainer" className="font-semibold text-brand-600 hover:underline">Sign in here</a>
      </p>
    </div>
  );
}

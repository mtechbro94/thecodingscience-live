import { Link, redirect, useLoaderData, useSearchParams } from 'react-router';
import { ShieldCheck } from 'lucide-react';
import { Alert } from '~/components/ui';
import { redirectIfSignedIn } from '~/features/auth/session';
import { apiUrl } from '~/lib/api';
import { cn } from '~/lib/cn';
import { seo } from '~/lib/seo';

export const meta = () => seo({
  title: 'Log in',
  description: 'Sign in to The Coding Science student portal with Google to access live classes, recordings, notes, and certificates.',
  path: '/login',
});

/** Legacy /login?role=admin and ?role=trainer go to their dedicated pages. @param {{ request: Request }} args */
export function loader({ request }) {
  const role = new URL(request.url).searchParams.get('role');
  if (role === 'admin') throw redirect('/login/admin', 301);
  if (role === 'trainer') throw redirect('/login/trainer', 301);
  return null;
}

/** @param {{ request: Request }} args */
export async function clientLoader({ request }) {
  return redirectIfSignedIn(request);
}

/** Student / Trainer switcher tabs for the primary sign-in screens. @param {{ active: 'student' | 'trainer', next?: string | null }} props */
export function RoleTabs({ active, next }) {
  const qs = next ? `?next=${encodeURIComponent(next)}` : '';
  return (
    <div role="tablist" aria-label="Account role" className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
      <Link
        to={`/login${qs}`}
        role="tab"
        aria-selected={active === 'student'}
        className={cn(
          'rounded-lg py-2 text-center text-sm font-semibold transition',
          active === 'student' ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white' : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white',
        )}
      >
        Student
      </Link>
      <Link
        to={`/login/trainer${qs}`}
        role="tab"
        aria-selected={active === 'trainer'}
        className={cn(
          'rounded-lg py-2 text-center text-sm font-semibold transition',
          active === 'trainer' ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white' : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white',
        )}
      >
        Trainer
      </Link>
    </div>
  );
}

export default function StudentLogin() {
  const data = /** @type {{ googleConfigured?: boolean } | undefined} */ (useLoaderData());
  const [params] = useSearchParams();
  const error = params.get('error');
  const next = params.get('next');
  const href = apiUrl(`/auth/google${next ? `?next=${encodeURIComponent(next)}` : ''}`);
  const googleConfigured = data?.googleConfigured ?? true;

  return (
    <div className="space-y-6">
      <RoleTabs active="student" next={next} />

      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Student sign in</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Continue with your Google account to access your courses, live classes, and certificates.
        </p>
      </div>

      {error && <Alert tone="danger">{error}</Alert>}

      {!googleConfigured && (
        <Alert tone="info">
          Google OAuth is not configured in this environment yet. Add <code className="font-mono text-xs">GOOGLE_CLIENT_ID</code> and <code className="font-mono text-xs">GOOGLE_CLIENT_SECRET</code> in <code className="font-mono text-xs">apps/api/.env</code> to enable student sign-in.
        </Alert>
      )}

      <a
        href={href}
        aria-disabled={!googleConfigured ? true : undefined}
        className={cn(
          'flex h-12 w-full items-center justify-center gap-3 rounded-xl bg-white font-semibold text-slate-800 shadow-xs ring-1 ring-slate-300 transition hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-100 dark:ring-slate-700 dark:hover:bg-slate-700/80',
          !googleConfigured && 'pointer-events-none opacity-60',
        )}
      >
        <svg aria-hidden="true" viewBox="0 0 48 48" className="size-5">
          <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
          <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
          <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
          <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
        </svg>
        Continue with Google
      </a>

      <div className="flex items-center justify-between border-t border-slate-200 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck aria-hidden="true" className="size-3.5 text-emerald-600 dark:text-emerald-400" />
          Protected with OAuth 2.0 PKCE
        </span>
        <Link to="/login/admin" className="font-medium hover:text-slate-700 hover:underline dark:hover:text-slate-200">
          Admin portal
        </Link>
      </div>
    </div>
  );
}

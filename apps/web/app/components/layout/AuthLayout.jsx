import { ArrowLeft, BadgeCheck, LockKeyhole, Sparkles } from 'lucide-react';
import { Link, Outlet } from 'react-router';
import { LogoMark } from './Logo.jsx';
import { ThemeToggle } from './ThemeToggle.jsx';

const HIGHLIGHTS = [
  { icon: Sparkles, text: 'Live mentor-led cohorts across Beginner, Intermediate, and Advanced levels' },
  { icon: BadgeCheck, text: 'Access recordings, live class links, projects & verified certificates' },
  { icon: LockKeyhole, text: 'Role-protected workspaces for students, trainers and admins' },
];

export default function AuthLayout() {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <aside className="relative isolate hidden flex-col justify-between overflow-hidden bg-slate-950 p-10 text-white lg:flex">
        <img src="/images/hero-tech.jpg" alt="" fetchPriority="high" decoding="async" className="absolute inset-0 -z-20 size-full object-cover object-right opacity-75" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-br from-slate-950/92 via-brand-950/80 to-slate-950/45" />
        <div aria-hidden="true" className="bg-grid-dark absolute inset-0 -z-10 opacity-50" />

        <Link to="/" className="flex w-fit items-center gap-2.5 text-lg font-extrabold tracking-tight">
          <LogoMark className="size-10" />
          <span>The Coding Science</span>
        </Link>

        <div className="max-w-md space-y-6">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-3 py-1 text-xs font-semibold text-brand-100 backdrop-blur-md">
            J&amp;K&apos;s First School of Technology and AI Innovations
          </p>
          <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-balance">
            Your coding &amp; AI classroom, built for every stage.
          </h2>
          <ul className="space-y-4 pt-2">
            {HIGHLIGHTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3 text-sm text-brand-100">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white/10 text-white ring-1 ring-white/15">
                  <Icon aria-hidden="true" className="size-4" />
                </span>
                <span className="pt-1 leading-relaxed">{text}</span>
              </li>
            ))}
          </ul>
        </div>

        <Link to="/" className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-brand-100 transition hover:text-white">
          <ArrowLeft aria-hidden="true" className="size-4" /> Back to website
        </Link>
      </aside>

      <div className="flex min-h-dvh flex-col bg-slate-50 dark:bg-slate-950">
        <header className="flex h-16 items-center justify-between px-4 sm:px-8">
          <Link to="/" className="flex items-center gap-2 font-extrabold tracking-tight lg:invisible">
            <LogoMark className="size-9" />
            <span className="text-sm sm:text-base">The Coding Science</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link to="/" className="text-sm font-medium text-slate-600 hover:text-slate-900 lg:hidden dark:text-slate-400 dark:hover:text-white">
              Home
            </Link>
            <ThemeToggle />
          </div>
        </header>

        <main className="flex flex-1 flex-col items-center justify-center px-4 pb-12 pt-4 sm:px-8">
          <div className="w-full max-w-md rounded-card bg-white p-6 shadow-xl ring-1 ring-slate-200/80 sm:p-8 dark:bg-slate-900 dark:ring-slate-800">
            <Outlet />
          </div>
          <p className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
            Having trouble signing in? <Link to="/contact" className="font-semibold text-brand-600 hover:underline dark:text-brand-300">Contact support</Link>
          </p>
        </main>
      </div>
    </div>
  );
}

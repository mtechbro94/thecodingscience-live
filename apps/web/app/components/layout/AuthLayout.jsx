import { ArrowLeft, BadgeCheck, LockKeyhole, Sparkles } from 'lucide-react';
import { Link, Outlet } from 'react-router';
import { LogoMark } from './Logo.jsx';
import { ThemeToggle } from './ThemeToggle.jsx';
import { Photo } from '~/components/blocks';

const HIGHLIGHTS = [
  { icon: Sparkles, text: 'Live mentor-led cohorts across Beginner, Intermediate, and Advanced levels' },
  { icon: BadgeCheck, text: 'Access recordings, live class links, projects & verified certificates' },
  { icon: LockKeyhole, text: 'Role-protected workspaces for students, trainers and admins' },
];

export default function AuthLayout() {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <aside className="relative isolate m-3 hidden flex-col justify-between overflow-hidden rounded-2xl bg-brand-800 p-10 text-white lg:flex dark:bg-slate-900 dark:ring-1 dark:ring-white/10">
        <Photo name="ai-circuit" alt="" priority className="pointer-events-none absolute inset-0 -z-10 size-full object-cover opacity-[0.14] mix-blend-luminosity" />
        <Link to="/" className="font-display flex w-fit items-center gap-2.5 text-lg font-semibold">
          <LogoMark className="size-10" />
          <span>The Coding Science</span>
        </Link>

        <div className="max-w-md space-y-6">
          <p className="text-sm font-medium text-brand-200">J&amp;K&apos;s First School of Technology and AI Innovations</p>
          <h2 className="text-5xl font-semibold leading-[1.05] text-balance">
            Your coding &amp; AI classroom, built for every stage.
          </h2>
          <ul className="space-y-4 pt-2">
            {HIGHLIGHTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3 text-sm text-brand-100">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white/10 text-brand-200">
                  <Icon aria-hidden="true" className="size-4" />
                </span>
                <span className="pt-1 leading-relaxed">{text}</span>
              </li>
            ))}
          </ul>
        </div>

        <Link to="/" className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-brand-200 transition hover:text-white">
          <ArrowLeft aria-hidden="true" className="size-4" /> Back to website
        </Link>
      </aside>

      <div className="relative isolate flex min-h-dvh flex-col overflow-hidden">
        <header className="flex h-16 items-center justify-between px-4 sm:px-8">
          <Link to="/" className="font-display flex items-center gap-2 font-semibold lg:invisible">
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
          <div className="glass page-in relative w-full max-w-md rounded-2xl p-6 sm:p-9">
            <Outlet />
          </div>
          <p className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
            Having trouble signing in? <Link to="/contact" className="font-medium text-brand-700 hover:underline dark:text-brand-300">Contact support</Link>
          </p>
        </main>
      </div>
    </div>
  );
}

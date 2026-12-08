import { ArrowLeft, BadgeCheck, LockKeyhole, Sparkles } from 'lucide-react';
import { Link, Outlet } from 'react-router';
import { AiCore, Particles } from '~/components/blocks/AiCore.jsx';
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
      <aside className="grain relative isolate m-3 hidden flex-col justify-between overflow-hidden rounded-[32px] bg-slate-950 p-10 text-white ring-1 ring-white/10 lg:flex">
        <div aria-hidden="true" className="drift absolute -left-24 -top-24 -z-10 size-96 rounded-full bg-violet-soft/20 blur-[100px]" />
        <div aria-hidden="true" className="drift absolute -bottom-24 right-0 -z-10 size-96 rounded-full bg-brand-300/15 blur-[100px] [--drift-dur:24s]" />
        <div aria-hidden="true" className="bg-grid-dark absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_70%_40%,black,transparent_70%)]" />
        <Particles className="-z-10" />
        <AiCore className="absolute -right-20 -top-6 -z-10 w-[26rem] opacity-80" />

        <Link to="/" className="font-display flex w-fit items-center gap-2.5 text-lg font-semibold tracking-[-0.02em]">
          <LogoMark className="size-10" />
          <span>The Coding Science</span>
        </Link>

        <div className="max-w-md space-y-6">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.05] px-3 py-1 text-xs font-medium text-slate-300 backdrop-blur-md">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-brand-300" />
            J&amp;K&apos;s First School of Technology and AI Innovations
          </p>
          <h2 className="text-5xl font-medium leading-[0.98] tracking-[-0.045em] text-balance">
            Your coding &amp; AI classroom, built for every stage.
          </h2>
          <ul className="space-y-4 pt-2">
            {HIGHLIGHTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3 text-sm text-slate-300">
                <span className="glass-dark grid size-8 shrink-0 place-items-center rounded-full text-brand-300">
                  <Icon aria-hidden="true" className="size-4" />
                </span>
                <span className="pt-1 leading-relaxed">{text}</span>
              </li>
            ))}
          </ul>
        </div>

        <Link to="/" className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-slate-400 transition hover:text-white">
          <ArrowLeft aria-hidden="true" className="size-4" /> Back to website
        </Link>
      </aside>

      <div className="relative isolate flex min-h-dvh flex-col overflow-hidden">
        <div aria-hidden="true" className="absolute right-[-10%] top-[10%] -z-10 size-[28rem] rounded-full bg-brand-300/10 blur-[120px]" />
        <header className="flex h-16 items-center justify-between px-4 sm:px-8">
          <Link to="/" className="font-display flex items-center gap-2 font-semibold tracking-[-0.02em] lg:invisible">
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
          <div className="glass page-in relative w-full max-w-md rounded-[28px] p-6 sm:p-9">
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

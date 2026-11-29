import { Link, Outlet } from 'react-router';

export default function AuthLayout() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-[radial-gradient(60%_50%_at_50%_0%,var(--color-brand-100),transparent)] px-4 py-12 dark:bg-[radial-gradient(60%_50%_at_50%_0%,var(--color-brand-900),transparent)]">
      <Link to="/" className="mb-8 flex items-center gap-2 font-extrabold tracking-tight">
        <span className="grid size-9 place-items-center rounded-lg bg-brand-600 text-sm text-white">TCS</span>
        The Coding Science
      </Link>
      <main className="w-full max-w-md rounded-card bg-white p-8 shadow-lg ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
        <Outlet />
      </main>
    </div>
  );
}

import { cn } from '~/lib/cn';

const TONES = {
  brand: 'bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-600/15 dark:bg-brand-900/40 dark:text-brand-200 dark:ring-brand-400/20',
  success: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/15 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-400/20',
  warning: 'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-600/15 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-400/20',
  danger: 'bg-red-50 text-red-700 ring-1 ring-inset ring-red-600/15 dark:bg-red-950/60 dark:text-red-300 dark:ring-red-400/20',
  neutral: 'bg-slate-100/80 text-slate-700 ring-1 ring-inset ring-slate-900/[0.06] dark:bg-slate-800/80 dark:text-slate-300 dark:ring-white/10',
};

/** @param {{ tone?: keyof typeof TONES, className?: string, children: import('react').ReactNode }} props */
export function Badge({ tone = 'brand', className, children }) {
  return <span className={cn('inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium tracking-tight', TONES[tone], className)}>{children}</span>;
}

import { cn } from '~/lib/cn';

const TONES = {
  brand: 'bg-brand-100 text-brand-800 ring-1 ring-inset ring-brand-600/20 dark:bg-brand-300/10 dark:text-brand-300 dark:ring-brand-300/25',
  success: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/15 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-400/20',
  warning: 'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-600/15 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-400/20',
  danger: 'bg-red-50 text-red-700 ring-1 ring-inset ring-red-600/15 dark:bg-red-950/60 dark:text-red-300 dark:ring-red-400/20',
  neutral: 'bg-slate-900/[0.04] text-slate-700 ring-1 ring-inset ring-slate-900/[0.08] dark:bg-white/[0.05] dark:text-slate-300 dark:ring-white/10',
};

/** @param {{ tone?: keyof typeof TONES, className?: string, children: import('react').ReactNode }} props */
export function Badge({ tone = 'brand', className, children }) {
  return <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium tracking-wide', TONES[tone], className)}>{children}</span>;
}

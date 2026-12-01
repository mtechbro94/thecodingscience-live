import { cn } from '~/lib/cn';

const TONES = {
  brand: 'bg-brand-50 text-brand-700 dark:bg-brand-900/50 dark:text-brand-200',
  success: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  warning: 'bg-amber-50 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  danger: 'bg-red-50 text-red-700 dark:bg-red-900/40 dark:text-red-300',
  neutral: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
};

/** @param {{ tone?: keyof typeof TONES, className?: string, children: import('react').ReactNode }} props */
export function Badge({ tone = 'brand', className, children }) {
  return <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold', TONES[tone], className)}>{children}</span>;
}

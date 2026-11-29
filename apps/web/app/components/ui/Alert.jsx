import { cn } from '~/lib/cn';

const TONES = {
  danger: 'bg-red-50 text-red-800 ring-red-200 dark:bg-red-950/50 dark:text-red-200 dark:ring-red-900',
  success: 'bg-emerald-50 text-emerald-800 ring-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-200 dark:ring-emerald-900',
  info: 'bg-brand-50 text-brand-800 ring-brand-200 dark:bg-brand-950/50 dark:text-brand-200 dark:ring-brand-900',
};

/** @param {{ tone?: keyof typeof TONES, children: import('react').ReactNode, className?: string }} props */
export function Alert({ tone = 'info', children, className }) {
  return (
    <div role={tone === 'danger' ? 'alert' : 'status'} className={cn('rounded-xl px-4 py-3 text-sm ring-1', TONES[tone], className)}>
      {children}
    </div>
  );
}

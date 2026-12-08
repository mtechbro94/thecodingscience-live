import { cn } from '~/lib/cn';

const TONES = {
  danger: 'bg-red-50 text-red-800 ring-red-200 dark:bg-coral/[0.08] dark:text-coral dark:ring-coral/25',
  success: 'bg-brand-50 text-brand-800 ring-brand-200 dark:bg-brand-300/[0.07] dark:text-brand-300 dark:ring-brand-300/25',
  info: 'bg-cyan-neon/10 text-teal-900 ring-cyan-neon/40 dark:bg-cyan-neon/[0.07] dark:text-cyan-neon dark:ring-cyan-neon/25',
};

/** @param {{ tone?: keyof typeof TONES, children: import('react').ReactNode, className?: string }} props */
export function Alert({ tone = 'info', children, className }) {
  return (
    <div role={tone === 'danger' ? 'alert' : 'status'} className={cn('rounded-2xl px-4 py-3 text-sm ring-1 backdrop-blur-md', TONES[tone], className)}>
      {children}
    </div>
  );
}

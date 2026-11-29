import { cn } from '~/lib/cn';

/** @param {{ className?: string, children: import('react').ReactNode } & import('react').HTMLAttributes<HTMLDivElement>} props */
export function Card({ className, children, ...rest }) {
  return (
    <div className={cn('rounded-card bg-white p-6 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800', className)} {...rest}>
      {children}
    </div>
  );
}

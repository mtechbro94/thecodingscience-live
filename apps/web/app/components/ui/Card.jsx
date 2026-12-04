import { cn } from '~/lib/cn';

/** Surface with the default 6-unit padding, unless className sets its own p-*. @param {{ className?: string, children: import('react').ReactNode } & import('react').HTMLAttributes<HTMLDivElement>} props */
export function Card({ className, children, ...rest }) {
  return (
    <div className={cn(!/(^|\s)p-\d/.test(className ?? '') && 'p-6', 'rounded-card bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-slate-200/90 dark:bg-slate-900/90 dark:ring-slate-800', className)} {...rest}>
      {children}
    </div>
  );
}

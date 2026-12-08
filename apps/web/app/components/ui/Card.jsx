import { cn } from '~/lib/cn';

/** Surface with the default 6-unit padding, unless className sets its own p-*. @param {{ className?: string, children: import('react').ReactNode } & import('react').HTMLAttributes<HTMLDivElement>} props */
export function Card({ className, children, ...rest }) {
  return (
    <div className={cn(!/(^|\s)p-\d/.test(className ?? '') && 'p-6', 'glass rounded-card', className)} {...rest}>
      {children}
    </div>
  );
}

import { useId } from 'react';
import { cn } from '~/lib/cn';

/** @param {{ label: string, error?: string } & import('react').TextareaHTMLAttributes<HTMLTextAreaElement>} props */
export function Textarea({ label, error, className, ...rest }) {
  const id = useId();
  return (
    <div className={cn('space-y-1.5', className)}>
      <label htmlFor={id} className="block text-sm font-medium text-slate-700 dark:text-slate-300">{label}</label>
      <textarea id={id} rows={5} aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-e` : undefined}
        className={cn('block w-full rounded-xl border bg-white/80 px-3.5 py-2.5 text-sm transition focus:outline-none focus:ring-4 dark:bg-white/[0.04]', error ? 'border-danger focus:ring-danger/15' : 'border-slate-900/12 focus:border-brand-600 focus:ring-brand-300/30 dark:border-white/12 dark:focus:border-brand-300 dark:focus:ring-brand-300/12')} {...rest} />
      {error && <p id={`${id}-e`} className="text-sm text-danger">{error}</p>}
    </div>
  );
}

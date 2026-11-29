import { useId } from 'react';
import { cn } from '~/lib/cn';

/** @param {{ label: string, error?: string } & import('react').TextareaHTMLAttributes<HTMLTextAreaElement>} props */
export function Textarea({ label, error, className, ...rest }) {
  const id = useId();
  return (
    <div className={cn('space-y-1.5', className)}>
      <label htmlFor={id} className="block text-sm font-medium text-slate-700 dark:text-slate-300">{label}</label>
      <textarea id={id} rows={5} aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-e` : undefined}
        className={cn('block w-full rounded-xl border bg-white px-3 py-2 text-sm dark:bg-slate-900', error ? 'border-danger' : 'border-slate-300 dark:border-slate-700')} {...rest} />
      {error && <p id={`${id}-e`} className="text-sm text-danger">{error}</p>}
    </div>
  );
}

import { useId } from 'react';
import { cn } from '~/lib/cn';

/**
 * Labelled text input with an error message slot.
 * @param {{ label: string, error?: string, hint?: string } & import('react').InputHTMLAttributes<HTMLInputElement>} props
 */
export function Input({ label, error, hint, className, id, ...rest }) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined;
  return (
    <div className={cn('space-y-1.5', className)}>
      <label htmlFor={inputId} className="block text-sm font-medium text-slate-700 dark:text-slate-300">{label}</label>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          'block h-11 w-full rounded-xl border bg-white/80 px-3.5 text-sm transition placeholder:text-slate-400 focus:outline-none focus:ring-4 dark:bg-white/[0.04] dark:placeholder:text-slate-500',
          error ? 'border-danger focus:ring-danger/15' : 'border-slate-900/12 focus:border-brand-600 focus:ring-brand-300/30 dark:border-white/12 dark:focus:border-brand-300 dark:focus:ring-brand-300/12',
        )}
        {...rest}
      />
      {error ? <p id={`${inputId}-error`} className="text-sm text-danger">{error}</p>
        : hint ? <p id={`${inputId}-hint`} className="text-sm text-slate-500">{hint}</p> : null}
    </div>
  );
}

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
          'block h-10 w-full rounded-xl border bg-white px-3 text-sm shadow-xs transition dark:bg-slate-900',
          error ? 'border-danger' : 'border-slate-300 focus:border-brand-500 dark:border-slate-700',
        )}
        {...rest}
      />
      {error ? <p id={`${inputId}-error`} className="text-sm text-danger">{error}</p>
        : hint ? <p id={`${inputId}-hint`} className="text-sm text-slate-500">{hint}</p> : null}
    </div>
  );
}

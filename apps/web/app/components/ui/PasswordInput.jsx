import { useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '~/lib/cn';

/**
 * Password input with an accessible show/hide visibility toggle.
 * @param {{ label: string, error?: string, hint?: string } & Omit<import('react').InputHTMLAttributes<HTMLInputElement>, 'type'>} props
 */
export function PasswordInput({ label, error, hint, className, id, ...rest }) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const [visible, setVisible] = useState(false);
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined;
  return (
    <div className={cn('space-y-1.5', className)}>
      <label htmlFor={inputId} className="block text-sm font-medium text-slate-700 dark:text-slate-300">{label}</label>
      <div className="relative">
        <input
          id={inputId}
          type={visible ? 'text' : 'password'}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            'block h-11 w-full rounded-xl border bg-white/80 pl-3.5 pr-10 text-sm transition focus:outline-none focus:ring-4 dark:bg-white/[0.04]',
            error ? 'border-danger focus:ring-danger/15' : 'border-slate-900/12 focus:border-brand-600 focus:ring-brand-300/30 dark:border-white/12 dark:focus:border-brand-300 dark:focus:ring-brand-300/12',
          )}
          {...rest}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          className="absolute inset-y-0 right-0 grid w-10 place-items-center text-slate-400 transition-colors hover:text-slate-700 dark:hover:text-slate-200"
        >
          {visible ? <EyeOff aria-hidden="true" className="size-4" /> : <Eye aria-hidden="true" className="size-4" />}
        </button>
      </div>
      {error ? <p id={`${inputId}-error`} className="text-sm text-danger">{error}</p>
        : hint ? <p id={`${inputId}-hint`} className="text-sm text-slate-500">{hint}</p> : null}
    </div>
  );
}

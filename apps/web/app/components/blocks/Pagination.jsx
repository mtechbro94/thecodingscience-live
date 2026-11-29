import { Link, useSearchParams } from 'react-router';
import { cn } from '~/lib/cn';

/** Prev/next links that keep the other query params. @param {{ meta: import('@tcs/shared').ListMeta }} props */
export function Pagination({ meta }) {
  const [params] = useSearchParams();
  if (meta.pages <= 1) return null;
  const href = (/** @type {number} */ page) => {
    const p = new URLSearchParams(params);
    p.set('page', String(page));
    return `?${p}`;
  };
  const cls = (/** @type {boolean} */ disabled) => cn('rounded-lg px-4 py-2 text-sm font-semibold ring-1 ring-slate-200 dark:ring-slate-700', disabled && 'pointer-events-none opacity-40');
  return (
    <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-3">
      <Link to={href(meta.page - 1)} className={cls(meta.page <= 1)} aria-disabled={meta.page <= 1}>Previous</Link>
      <span className="text-sm text-slate-600 dark:text-slate-400">Page {meta.page} of {meta.pages}</span>
      <Link to={href(meta.page + 1)} className={cls(meta.page >= meta.pages)} aria-disabled={meta.page >= meta.pages}>Next</Link>
    </nav>
  );
}

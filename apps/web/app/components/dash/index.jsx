import { useEffect, useId, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Alert, Button, Card } from '~/components/ui';
import { cn } from '~/lib/cn';
import { useI18n } from '~/i18n';

/** Page title row with optional actions on the right. @param {{ title: string, subtitle?: string, actions?: import('react').ReactNode }} props */
export function DashHeader({ title, subtitle, actions }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-[2rem] font-medium leading-tight sm:text-[2.6rem]">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

/** KPI tile. @param {{ label: string, value: import('react').ReactNode, hint?: string, tone?: 'default' | 'warning' }} props */
export function Stat({ label, value, hint, tone = 'default' }) {
  return (
    <Card className={cn('lift p-5', tone === 'warning' && 'border-amber-400/50 dark:border-amber-400/40')}>
      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
      <p className="font-display mt-2 text-3xl font-medium tabular-nums">{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </Card>
  );
}

/** Loading / error / empty states around a data block. @param {{ loading: boolean, error: Error | null, empty?: boolean, emptyText?: string, onRetry?: () => void, children: import('react').ReactNode }} props */
export function DataState({ loading, error, empty, emptyText, onRetry, children }) {
  const { t } = useI18n();
  if (error) {
    return (
      <Alert tone="danger" className="flex items-center justify-between gap-3">
        <span>{error.message}</span>
        {onRetry && <Button size="sm" variant="secondary" onClick={onRetry}>{t('dash.retry')}</Button>}
      </Alert>
    );
  }
  if (loading && empty !== false) return <div role="status" className="flex items-center justify-center gap-3 py-12 text-sm text-slate-500"><span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-slate-900/10 border-t-brand-500 dark:border-white/10 dark:border-t-brand-300" />{t('dash.loading')}</div>;
  if (empty) return <div className="relative overflow-hidden rounded-card border border-dashed border-slate-900/15 py-14 text-center text-sm text-slate-500 dark:border-white/12"><span aria-hidden="true" className="mx-auto mb-4 block size-10 rounded-full border border-dashed border-current opacity-40" />{emptyText ?? t('dash.empty')}</div>;
  return <>{children}</>;
}

/**
 * @template R
 * @typedef {{ key: string, label: string, render?: (row: R) => import('react').ReactNode, className?: string }} Column
 */

/**
 * Responsive table: a real table from sm up, stacked cards on phones.
 * @template R
 * @param {{ columns: Column<R>[], rows: R[], onRowClick?: (row: R) => void, rowKey?: (row: R) => string | number }} props
 */
export function DataTable({ columns, rows, onRowClick, rowKey = (/** @type {any} */ r) => r.id }) {
  const cell = (/** @type {Column<R>} */ c, /** @type {R} */ row) => (c.render ? c.render(row) : /** @type {any} */ (row)[c.key] ?? '—');
  return (
    <div className="glass overflow-hidden rounded-card">
      <table className="hidden w-full text-left text-sm sm:table">
        <thead className="border-b border-slate-900/10 text-xs font-semibold text-slate-500 dark:border-white/[0.08]">
          <tr>{columns.map((c) => <th key={c.key} scope="col" className={cn('px-4 py-3.5 font-medium', c.className)}>{c.label}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-slate-900/[0.06] dark:divide-white/[0.06]">
          {rows.map((row) => (
            <tr key={rowKey(row)} onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={cn('transition-colors', onRowClick && 'cursor-pointer hover:bg-slate-900/[0.03] dark:hover:bg-white/[0.04]')}>
              {columns.map((c, i) => (
                <td key={c.key} className={cn('px-4 py-3 align-top', c.className)}>
                  {i === 0 && onRowClick
                    ? <button type="button" className="text-left font-semibold text-brand-700 hover:underline dark:text-brand-300" onClick={(e) => { e.stopPropagation(); onRowClick(row); }}>{cell(c, row)}</button>
                    : cell(c, row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <ul className="divide-y divide-slate-900/[0.06] sm:hidden dark:divide-white/[0.06]">
        {rows.map((row) => (
          // Same pattern as the table row: the whole item is tappable, the title is the keyboard target,
          // so cells may hold their own buttons (no button inside a button).
          <li key={rowKey(row)} onClick={onRowClick ? () => onRowClick(row) : undefined} className={cn('px-4 py-3 text-sm', onRowClick && 'cursor-pointer')}>
            <span className="block font-semibold">
              {onRowClick
                ? <button type="button" className="text-left" onClick={(e) => { e.stopPropagation(); onRowClick(row); }}>{cell(columns[0], row)}</button>
                : cell(columns[0], row)}
            </span>
            <span className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-slate-600 dark:text-slate-400">
              {columns.slice(1).map((c) => <span key={c.key}>{cell(c, row)}</span>)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Side panel for edit forms (full screen on phones). Escape closes it. @param {{ open: boolean, title: string, onClose: () => void, children: import('react').ReactNode, wide?: boolean }} props */
export function Drawer({ open, title, onClose, children, wide }) {
  const { t } = useI18n();
  const ref = useRef(/** @type {HTMLDivElement | null} */ (null));
  const titleId = useId();
  useEffect(() => {
    if (!open) return;
    const prev = /** @type {HTMLElement | null} */ (document.activeElement);
    ref.current?.focus();
    const onKey = (/** @type {KeyboardEvent} */ e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); prev?.focus?.(); };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button type="button" aria-label={t('dash.close')} className="page-in absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby={titleId}
        className={cn('drawer-in relative flex h-full w-full flex-col border-l border-slate-900/10 bg-white/95 shadow-2xl outline-none backdrop-blur-2xl dark:border-white/10 dark:bg-[#0d0d0e]/95', wide ? 'sm:max-w-2xl' : 'sm:max-w-lg')}>
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-900/10 px-5 dark:border-white/[0.08]">
          <h2 id={titleId} className="truncate text-xl font-medium">{title}</h2>
          <Button variant="ghost" size="sm" onClick={onClose}>{t('dash.close')}</Button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}

/** Pill tabs. @param {{ tabs: { id: string, label: string, count?: number }[], value: string, onChange: (id: string) => void }} props */
export function Tabs({ tabs, value, onChange }) {
  return (
    <div role="tablist" className="mb-4 flex gap-1 overflow-x-auto">
      {tabs.map((t) => (
        <button key={t.id} type="button" role="tab" aria-selected={value === t.id} onClick={() => onChange(t.id)}
          className={cn('whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition-colors',
            value === t.id ? 'bg-brand-300 text-slate-950' : 'bg-slate-900/[0.05] text-slate-700 hover:bg-slate-900/10 dark:bg-white/[0.05] dark:text-slate-300 dark:hover:bg-white/[0.1]')}>
          {t.label}{t.count ? <span className="ml-1.5 opacity-80">({t.count})</span> : null}
        </button>
      ))}
    </div>
  );
}

/**
 * Search box + select filters kept in the URL (?q=&status=), so views are linkable.
 * @param {{ filters?: { name: string, label: string, options: (string | [string, string])[] }[], placeholder?: string }} props
 */
export function ListToolbar({ filters = [], placeholder = 'Search…' }) {
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState(params.get('q') ?? '');
  const set = (/** @type {string} */ key, /** @type {string} */ value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    next.delete('page');
    setParams(next, { replace: true });
  };
  return (
    <form role="search" className="mb-4 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); set('q', q.trim()); }}>
      <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} aria-label="Search"
        className="h-10 min-w-0 flex-1 basis-full rounded-xl border border-slate-300 bg-white px-3 text-sm sm:max-w-xs sm:basis-auto dark:border-slate-700 dark:bg-slate-900" />
      {filters.map((f) => (
        <select key={f.name} aria-label={f.label} value={params.get(f.name) ?? ''} onChange={(e) => set(f.name, e.target.value)}
          className="h-10 min-w-0 max-w-full rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900">
          <option value="">{f.label}: all</option>
          {f.options.map((o) => {
            const [value, label] = Array.isArray(o) ? o : [o, o.replace(/_/g, ' ')];
            return <option key={value} value={value}>{label}</option>;
          })}
        </select>
      ))}
      <Button type="submit" variant="secondary">Search</Button>
    </form>
  );
}

/** Page controls bound to ?page=. @param {{ meta?: { page: number, pages: number, total: number } }} props */
export function Pager({ meta }) {
  const { t } = useI18n();
  const [params, setParams] = useSearchParams();
  if (!meta || meta.pages <= 1) return meta ? <p className="mt-3 text-xs text-slate-500">{t('dash.total', { count: meta.total })}</p> : null;
  const go = (/** @type {number} */ page) => { const n = new URLSearchParams(params); n.set('page', String(page)); setParams(n); };
  return (
    <div className="mt-4 flex items-center justify-between text-sm">
      <span className="text-slate-500">{t('dash.total', { count: meta.total })}</span>
      <div className="flex items-center gap-2">
        <Button size="sm" variant="secondary" disabled={meta.page <= 1} onClick={() => go(meta.page - 1)}>{t('common.previous')}</Button>
        <span className="tabular-nums text-slate-600 dark:text-slate-400">{meta.page} / {meta.pages}</span>
        <Button size="sm" variant="secondary" disabled={meta.page >= meta.pages} onClick={() => go(meta.page + 1)}>{t('common.next')}</Button>
      </div>
    </div>
  );
}

/** A button that asks once ("Click again to confirm") instead of a browser dialog. @param {{ onConfirm: () => void | Promise<void>, children: import('react').ReactNode, confirmLabel?: string, size?: 'sm' | 'md', variant?: 'danger' | 'secondary' }} props */
export function ConfirmButton({ onConfirm, children, confirmLabel = 'Click again to confirm', size = 'sm', variant = 'danger' }) {
  const [armed, setArmed] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 4000);
    return () => clearTimeout(t);
  }, [armed]);
  return (
    <Button size={size} variant={armed ? 'danger' : variant === 'danger' ? 'secondary' : variant} disabled={busy}
      onClick={async () => {
        if (!armed) return setArmed(true);
        setBusy(true);
        try { await onConfirm(); } finally { setBusy(false); setArmed(false); }
      }}>
      {armed ? confirmLabel : children}
    </Button>
  );
}

/** Small coloured status label with a sensible tone per status word. @param {{ status: string | null | undefined }} props */
export function StatusBadge({ status }) {
  const { t } = useI18n();
  if (!status) return null;
  const tone = ['paid', 'verified', 'captured', 'published', 'active', 'approved', 'accepted', 'confirmed', 'replied'].includes(status) ? 'success'
    : ['pending', 'submitted', 'review', 'new', 'shortlisted', 'created', 'draft'].includes(status) ? 'warning'
      : ['failed', 'rejected', 'cancelled', 'revoked', 'deactivated', 'refunded', 'unsubscribed'].includes(status) ? 'danger' : 'neutral';
  const cls = {
    success: 'bg-emerald-50 text-emerald-700 dark:bg-brand-300/10 dark:text-brand-300',
    warning: 'bg-amber-50 text-amber-700 dark:bg-amber-300/10 dark:text-amber-300',
    danger: 'bg-red-50 text-red-700 dark:bg-coral/10 dark:text-coral',
    neutral: 'bg-slate-100 text-slate-700 dark:bg-white/[0.06] dark:text-slate-300',
  }[tone];
  return <span className={cn('inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize', cls)}>{t(`status.${status}`, { defaultValue: status.replace(/_/g, ' ') })}</span>;
}

/** Thin progress bar. @param {{ value: number, label?: string }} props */
export function Progress({ value, label }) {
  const { t } = useI18n();
  const v = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div>
      <div className="h-1.5 overflow-hidden rounded-full bg-slate-900/[0.07] dark:bg-white/[0.08]" role="progressbar" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} aria-label={label ?? t('dash.progress')}>
        <div className="h-full rounded-full bg-brand-600 dark:bg-brand-300" style={{ width: `${v}%` }} />
      </div>
      <p className="mt-1 text-xs text-slate-500">{t('dash.complete', { value: v })}</p>
    </div>
  );
}

export { FieldForm } from './FieldForm.jsx';

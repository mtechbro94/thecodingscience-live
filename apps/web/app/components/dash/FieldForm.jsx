import { useId, useState } from 'react';
import { Alert, Button } from '~/components/ui';
import { ApiRequestError } from '~/lib/api';
import { cn } from '~/lib/cn';
import { MediaInput } from './MediaInput.jsx';

/**
 * @typedef {object} Field
 * @property {string} name     camelCase key sent to the API
 * @property {string} label
 * @property {'text'|'email'|'password'|'url'|'textarea'|'markdown'|'number'|'money'|'select'|'checkbox'|'list'|'datetime'|'media'} [type]
 * @property {import('@tcs/shared').UploadPurpose} [purpose]   for media
 * @property {string} [urlFrom]   for media: API column with the current file URL (preview)
 * @property {(string | [string | number, string])[]} [options]   for select
 * @property {string} [from]   column in the API row (defaults to snake_case of name)
 * @property {string} [hint]
 * @property {boolean} [required]
 * @property {boolean} [createOnly]   hidden when editing
 * @property {boolean} [nullable]     empty → null (instead of being left out)
 * @property {string} [placeholder]
 */

/** Date → value for <input type=datetime-local>, in the browser's time zone. @param {Date} d */
const localInput = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);

const snake = (/** @type {string} */ s) => s.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);

/** API row → form input strings. @param {Field[]} fields @param {any} row */
function toInputs(fields, row) {
  /** @type {Record<string, any>} */
  const out = {};
  for (const f of fields) {
    const v = row?.[f.from ?? snake(f.name)];
    if (f.type === 'checkbox') out[f.name] = !!v;
    else if (f.type === 'money') out[f.name] = v == null ? '' : String(v / 100);
    else if (f.type === 'list') out[f.name] = Array.isArray(v) ? v.join('\n') : '';
    else if (f.type === 'datetime') out[f.name] = v ? localInput(new Date(v)) : '';
    else out[f.name] = v == null ? '' : String(v);
  }
  return out;
}

/** Form input strings → API body (only changed fields when editing). @param {Field[]} fields @param {Record<string, any>} inputs @param {Record<string, any> | null} initial */
function toBody(fields, inputs, initial) {
  /** @type {Record<string, unknown>} */
  const body = {};
  for (const f of fields) {
    const raw = inputs[f.name];
    if (initial && raw === initial[f.name]) continue;
    let v;
    if (f.type === 'checkbox') v = !!raw;
    else if (f.type === 'money') v = raw === '' ? null : Math.round(Number(raw) * 100);
    else if (f.type === 'number') v = raw === '' ? null : Number(raw);
    else if (f.type === 'list') v = String(raw).split('\n').map((s) => s.trim()).filter(Boolean);
    else if (f.type === 'datetime') v = raw ? new Date(raw).toISOString() : null;
    else if (f.type === 'media') v = raw === '' ? null : Number(raw);
    else if (f.type === 'select' && /^\d+$/.test(String(raw)) && f.options?.some((o) => Array.isArray(o) && typeof o[0] === 'number')) v = raw === '' ? null : Number(raw);
    else v = raw;
    // Create: empty means "use the API default". Edit: empty text clears it; empty numbers clear only when nullable.
    if (!initial && (v === '' || v === null)) continue;
    if (initial && v === null && !f.nullable) continue;
    body[f.name] = v;
  }
  return body;
}

/**
 * Config-driven form for admin/trainer editors. Maps API field errors back onto inputs.
 * @param {{ fields: Field[], row?: any, onSubmit: (body: Record<string, unknown>) => Promise<unknown>, submitLabel?: string, footer?: import('react').ReactNode }} props
 */
export function FieldForm({ fields, row, onSubmit, submitLabel = 'Save', footer }) {
  const editing = !!row;
  const visible = fields.filter((f) => !(editing && f.createOnly));
  const [initial] = useState(() => (editing ? toInputs(visible, row) : null));
  const [inputs, setInputs] = useState(() => toInputs(visible, row ?? {}));
  const [errors, setErrors] = useState(/** @type {Record<string, string>} */ ({}));
  const [formError, setFormError] = useState('');
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const formId = useId();

  const set = (/** @type {string} */ name, /** @type {unknown} */ value) => { setInputs((s) => ({ ...s, [name]: value })); setSaved(false); };

  async function submit(/** @type {import('react').FormEvent} */ e) {
    e.preventDefault();
    setErrors({}); setFormError(''); setSaved(false);
    const body = toBody(visible, inputs, initial);
    if (editing && !Object.keys(body).length) { setSaved(true); return; }
    setBusy(true);
    try {
      await onSubmit(body);
      setSaved(true);
    } catch (err) {
      if (err instanceof ApiRequestError && err.fields) {
        setErrors(Object.fromEntries(Object.entries(err.fields).map(([k, v]) => [k.split('.')[0], v[0]])));
        const known = Object.keys(err.fields).some((k) => visible.some((f) => f.name === k.split('.')[0]));
        if (!known) setFormError(err.message);
      } else {
        setFormError(err instanceof Error ? err.message : 'Something went wrong');
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      {formError && <Alert tone="danger">{formError}</Alert>}
      {visible.map((f) => {
        const id = `${formId}-${f.name}`;
        const err = errors[f.name];
        const control = cn('block w-full rounded-xl border bg-white px-3 text-sm dark:bg-slate-900', err ? 'border-danger' : 'border-slate-300 dark:border-slate-700');
        const common = { id, name: f.name, 'aria-invalid': err ? true : undefined, 'aria-describedby': err ? `${id}-e` : f.hint ? `${id}-h` : undefined };
        if (f.type === 'checkbox') {
          return (
            <label key={f.name} htmlFor={id} className="flex items-center gap-2 text-sm font-medium">
              <input type="checkbox" {...common} checked={!!inputs[f.name]} onChange={(e) => set(f.name, e.target.checked)} className="size-4 rounded border-slate-300 accent-brand-600" />
              {f.label}
            </label>
          );
        }
        if (f.type === 'media' && f.purpose) {
          return (
            <MediaInput key={f.name} name={f.name} label={f.label} purpose={f.purpose} hint={f.hint} error={err}
              url={row?.[f.urlFrom ?? '']} onChange={(m) => set(f.name, m ? String(m.id) : '')} />
          );
        }
        let el;
        if (f.type === 'textarea' || f.type === 'markdown' || f.type === 'list') {
          el = <textarea {...common} rows={f.type === 'markdown' ? 14 : f.type === 'list' ? 4 : 4} value={inputs[f.name]} placeholder={f.placeholder}
            onChange={(e) => set(f.name, e.target.value)} className={cn(control, 'py-2', f.type === 'markdown' && 'font-mono')} />;
        } else if (f.type === 'select') {
          el = (
            <select {...common} value={inputs[f.name]} onChange={(e) => set(f.name, e.target.value)} className={cn(control, 'h-10')}>
              {!f.required && <option value="">—</option>}
              {(f.options ?? []).map((o) => {
                const [value, label] = Array.isArray(o) ? o : [o, o.replace(/_/g, ' ')];
                return <option key={value} value={value}>{label}</option>;
              })}
            </select>
          );
        } else {
          const type = f.type === 'money' || f.type === 'number' ? 'number' : f.type === 'datetime' ? 'datetime-local' : f.type ?? 'text';
          el = <input {...common} type={type} step={f.type === 'money' ? '0.01' : undefined} min={f.type === 'money' ? 0 : undefined} value={inputs[f.name]}
            placeholder={f.placeholder} onChange={(e) => set(f.name, e.target.value)} className={cn(control, 'h-10')} />;
        }
        return (
          <div key={f.name} className="space-y-1.5">
            <label htmlFor={id} className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              {f.label}{f.type === 'money' && ' (₹)'}{f.required && <span className="text-danger dark:text-coral"> *</span>}
            </label>
            {el}
            {err ? <p id={`${id}-e`} className="text-sm text-danger">{err}</p>
              : f.hint ? <p id={`${id}-h`} className="text-xs text-slate-500">{f.hint}</p> : null}
          </div>
        );
      })}
      <div className="flex flex-wrap items-center gap-3 pt-2">
        <Button type="submit" disabled={busy}>{busy ? 'Saving…' : submitLabel}</Button>
        {saved && <span role="status" className="text-sm text-emerald-600">Saved</span>}
        {footer}
      </div>
    </form>
  );
}

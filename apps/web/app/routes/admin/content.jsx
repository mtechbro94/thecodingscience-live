import { useSearchParams } from 'react-router';
import { DashHeader, DataState } from '~/components/dash';
import { mutate, useApi } from '~/features/dash/useApi';
import { JsonMapEditor } from '~/features/admin/JsonMapEditor';
import en from '~/i18n/en.js';

/** Sections of the public site whose text can be edited; each is a top-level group in the built-in text. */
const PAGES = ['home', 'programs', 'courses', 'course', 'track', 'about', 'contact', 'internships', 'careers', 'blog', 'search', 'footer', 'nav'];

/** Built-in text of one section as "key → text", nested groups joined with dots (arrays stay whole). @param {any} node @param {string} [prefix] @returns {Record<string, unknown>} */
function flatten(node, prefix = '') {
  /** @type {Record<string, unknown>} */
  const out = {};
  for (const [k, v] of Object.entries(node ?? {})) {
    if (v && typeof v === 'object' && !Array.isArray(v)) Object.assign(out, flatten(v, `${prefix}${k}.`));
    else out[`${prefix}${k}`] = v;
  }
  return out;
}

/** CMS text blocks per page (the public site reads GET /content). */
export default function AdminContent() {
  const [params, setParams] = useSearchParams();
  const page = params.get('page') ?? 'home';
  const { data, loading, error, reload } = useApi(`/admin/content/${page}`);
  return (
    <>
      <DashHeader title="Site content" subtitle="Change any text on the public site. Pick a built-in line to edit it, or clear a block to go back to the original." />
      <div className="mb-4 flex flex-wrap gap-2">
        <select aria-label="Page" value={page} onChange={(e) => setParams({ page: e.target.value })} className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm capitalize dark:border-slate-700 dark:bg-slate-900">
          {PAGES.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>
      <DataState loading={loading} error={error} onRetry={reload} empty={!data}>
        {data ? <JsonMapEditor key={page} value={/** @type {any} */ (data)} suggestions={flatten(en[/** @type {keyof typeof en} */ (page)])} keyPattern={/^[A-Za-z0-9_.-]{1,60}$/} keyHint="letters, numbers, _ . -" onSave={async (blocks) => { await mutate(`/admin/content/${page}`, 'PUT', { blocks }); }} /> : null}
      </DataState>
    </>
  );
}

import { useSearchParams } from 'react-router';
import { LOCALES } from '@tcs/shared';
import { DashHeader, DataState } from '~/components/dash';
import { mutate, useApi } from '~/features/dash/useApi';
import { JsonMapEditor } from '~/features/admin/JsonMapEditor';

const PAGES = ['home', 'about', 'contact', 'internships', 'careers', 'programs'];

/** CMS blocks per page and locale (public pages read GET /content/:page?locale=). */
export default function AdminContent() {
  const [params, setParams] = useSearchParams();
  const page = params.get('page') ?? 'home';
  const locale = params.get('locale') ?? 'en';
  const { data, loading, error, reload } = useApi(`/admin/content/${page}?locale=${locale}`);
  return (
    <>
      <DashHeader title="Site content" subtitle="Text blocks shown on public pages. Hindi falls back to English for any block that's missing." />
      <div className="mb-4 flex flex-wrap gap-2">
        <select aria-label="Page" value={page} onChange={(e) => setParams({ page: e.target.value, locale })} className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm capitalize dark:border-slate-700 dark:bg-slate-900">
          {PAGES.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
        <select aria-label="Language" value={locale} onChange={(e) => setParams({ page, locale: e.target.value })} className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900">
          {LOCALES.map((l) => <option key={l} value={l}>{l === 'en' ? 'English' : 'हिन्दी (Hindi)'}</option>)}
        </select>
      </div>
      <DataState loading={loading} error={error} onRetry={reload} empty={!data}>
        {data ? <JsonMapEditor key={`${page}-${locale}`} value={/** @type {any} */ (data)} onSave={async (blocks) => { await mutate(`/admin/content/${page}`, 'PUT', { locale, blocks }); }} /> : null}
      </DataState>
    </>
  );
}

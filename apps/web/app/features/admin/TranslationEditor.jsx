import { Card } from '~/components/ui';
import { DataState, FieldForm } from '~/components/dash';
import { mutate, useApi } from '~/features/dash/useApi';

const LABELS = /** @type {Record<string, string>} */ ({
  title: 'Title', name: 'Name', summary: 'Summary', description: 'Description', description_md: 'Description (Markdown)',
  duration: 'Duration', badge: 'Badge', excerpt: 'Summary', content_md: 'Post (Markdown)', body: 'Story',
  expertise_required: 'Expertise required', location: 'Location', employment_type: 'Employment type', stipend_info: 'Pay / stipend',
});
const LONG = new Set(['summary', 'description', 'excerpt', 'body']);

/**
 * Hindi version of an item's text fields. Empty fields fall back to English on /hi pages; clearing a
 * field removes its translation.
 * @param {{ type: import('@tcs/shared').TranslatableType, id: number, source?: Record<string, any>, card?: boolean }} props
 */
export function TranslationEditor({ type, id, source, card = true }) {
  const { data, loading, error, reload } = useApi(`/admin/translations/${type}/${id}`);
  const d = /** @type {{ fields: string[], values: Record<string, string> } | null} */ (data);
  const body = (
    <>
      <h2 className="font-bold">Hindi version</h2>
      <p className="mb-4 mt-1 text-sm text-slate-500">Shown on /hi pages. Leave a field empty to use the English text.</p>
      <DataState loading={loading} error={error} onRetry={reload} empty={!d}>
        {d && (
          <FieldForm key={JSON.stringify(d.values)} row={d.values} submitLabel="Save Hindi version"
            onSubmit={async (fields) => { await mutate(`/admin/translations/${type}/${id}`, 'PUT', { locale: 'hi', fields }); await reload(); }}
            fields={d.fields.map((f) => {
              const en = source?.[f];
              return {
                name: f, from: f, label: LABELS[f] ?? f,
                type: f.endsWith('_md') ? 'markdown' : LONG.has(f) ? 'textarea' : 'text',
                hint: typeof en === 'string' && en ? `English: ${en.length > 120 ? `${en.slice(0, 120)}…` : en}` : undefined,
              };
            })} />
        )}
      </DataState>
    </>
  );
  return card ? <Card>{body}</Card> : <div className="border-t border-slate-200 pt-6 dark:border-slate-800">{body}</div>;
}

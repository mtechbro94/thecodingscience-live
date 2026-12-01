import { useState } from 'react';
import { Alert, Button, Card } from '~/components/ui';

/**
 * Edit a flat map of key → JSON value (CMS blocks, site settings). Plain strings can be typed
 * without quotes; anything else must be valid JSON. Removing a key sends null (the API deletes it).
 * `suggestions` (key → default value) adds a picker so staff can start from the built-in text.
 * @param {{ value: Record<string, unknown>, onSave: (changes: Record<string, unknown>) => Promise<void>, keyPattern?: RegExp, keyHint?: string, suggestions?: Record<string, unknown> }} props
 */
export function JsonMapEditor({ value, onSave, keyPattern = /^[a-z0-9_.-]{1,60}$/, keyHint = 'lowercase letters, numbers, _ . -', suggestions = {} }) {
  const toText = (/** @type {unknown} */ v) => (typeof v === 'string' ? v : JSON.stringify(v, null, 2));
  const [rows, setRows] = useState(() => Object.entries(value).map(([k, v]) => ({ key: k, text: toText(v), isNew: false })));
  const [removed, setRemoved] = useState(/** @type {string[]} */ ([]));
  const [msg, setMsg] = useState(/** @type {{ tone: 'success' | 'danger', text: string } | null} */ (null));
  const [busy, setBusy] = useState(false);

  const available = Object.keys(suggestions).filter((k) => !rows.some((r) => r.key === k));
  /** @param {string} key */
  function addSuggestion(key) {
    if (key) setRows((rs) => [...rs, { key, text: toText(suggestions[key]), isNew: true }]);
  }

  async function save() {
    setMsg(null);
    /** @type {Record<string, unknown>} */
    const changes = Object.fromEntries(removed.map((k) => [k, null]));
    for (const r of rows) {
      if (!keyPattern.test(r.key)) return setMsg({ tone: 'danger', text: `"${r.key || '(empty)'}" is not a valid key (${keyHint}).` });
      const t = r.text.trim();
      let parsed;
      if (/^[[{"]|^(true|false|null|-?\d+(\.\d+)?)$/.test(t)) {
        try { parsed = JSON.parse(t); } catch { return setMsg({ tone: 'danger', text: `"${r.key}" is not valid JSON.` }); }
      } else parsed = r.text;
      if (r.isNew || toText(value[r.key]) !== r.text) changes[r.key] = parsed;
    }
    if (!Object.keys(changes).length) return setMsg({ tone: 'success', text: 'No changes.' });
    setBusy(true);
    try {
      await onSave(changes);
      setRemoved([]);
      setRows((rs) => rs.map((r) => ({ ...r, isNew: false })));
      setMsg({ tone: 'success', text: 'Saved.' });
    } catch (err) {
      setMsg({ tone: 'danger', text: /** @type {Error} */ (err).message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      {msg && <Alert tone={msg.tone} className="mb-4">{msg.text}</Alert>}
      <ul className="space-y-4">
        {rows.map((r, i) => (
          <li key={i} className="space-y-1.5">
            <div className="flex gap-2">
              <input aria-label="Key" value={r.key} readOnly={!r.isNew} onChange={(e) => setRows((rs) => rs.map((x, j) => (j === i ? { ...x, key: e.target.value } : x)))}
                className="h-9 min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 font-mono text-sm read-only:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:read-only:bg-slate-800" />
              <Button size="sm" variant="ghost" aria-label={`Remove ${r.key}`} onClick={() => { if (!r.isNew) setRemoved((x) => [...x, r.key]); setRows((rs) => rs.filter((_, j) => j !== i)); }}>Remove</Button>
            </div>
            <textarea aria-label={`Value for ${r.key || 'new key'}`} rows={Math.min(12, Math.max(2, r.text.split('\n').length))} value={r.text}
              onChange={(e) => setRows((rs) => rs.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)))}
              className="block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-900" />
          </li>
        ))}
        {rows.length === 0 && <li className="text-sm text-slate-500">Nothing set yet.</li>}
      </ul>
      <div className="mt-4 flex flex-wrap gap-2">
        {available.length > 0 && (
          <select aria-label="Start from built-in text" value="" onChange={(e) => addSuggestion(e.target.value)} className="h-10 max-w-full rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900">
            <option value="">Edit built-in text…</option>
            {available.map((k) => <option key={k} value={k}>{k}</option>)}
          </select>
        )}
        <Button variant="secondary" onClick={() => setRows((rs) => [...rs, { key: '', text: '', isNew: true }])}>Add</Button>
        <Button onClick={save} disabled={busy}>{busy ? 'Saving…' : 'Save'}</Button>
      </div>
    </Card>
  );
}

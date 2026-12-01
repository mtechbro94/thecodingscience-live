import { useState } from 'react';
import { Alert, Button, Card } from '~/components/ui';
import { StatusBadge } from '~/components/dash';
import { mutate, useApi } from '~/features/dash/useApi';
import { formatDate, formatINR } from '~/lib/format';

/**
 * Ordered course picker for a career track or combo (PUT {api}/:id/courses).
 * @param {{ api: string, id: number, courses: any[], withRequired?: boolean, onSaved: () => void }} props
 */
export function CourseListEditor({ api, id, courses, withRequired, onSaved }) {
  const all = useApi('/admin/courses?limit=100&sort=title');
  const [items, setItems] = useState(() => courses.map((c) => ({ courseId: c.id, title: c.title, isRequired: c.is_required ?? true })));
  const [pick, setPick] = useState('');
  const [msg, setMsg] = useState(/** @type {{ tone: 'success' | 'danger', text: string } | null} */ (null));
  /** @type {any[]} */
  const options = (/** @type {any} */ (all.data) ?? []).filter((c) => !items.some((i) => i.courseId === c.id));

  const move = (/** @type {number} */ i, /** @type {number} */ d) => setItems((xs) => {
    const next = [...xs];
    const j = i + d;
    if (j < 0 || j >= next.length) return xs;
    [next[i], next[j]] = [next[j], next[i]];
    return next;
  });

  return (
    <Card className="p-5">
      <h3 className="font-bold">Courses included</h3>
      <p className="mb-3 text-sm text-slate-500">Buying this creates one enrollment per course, in this order.</p>
      {msg && <Alert tone={msg.tone} className="mb-3">{msg.text}</Alert>}
      <ol className="space-y-2">
        {items.map((it, i) => (
          <li key={it.courseId} className="flex flex-wrap items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-sm dark:bg-slate-800/60">
            <span className="w-5 tabular-nums text-slate-400">{i + 1}</span>
            <span className="min-w-0 flex-1 font-medium">{it.title}</span>
            {withRequired && (
              <label className="flex items-center gap-1 text-xs">
                <input type="checkbox" checked={it.isRequired} onChange={(e) => setItems((xs) => xs.map((x) => (x.courseId === it.courseId ? { ...x, isRequired: e.target.checked } : x)))} className="accent-brand-600" />
                Required
              </label>
            )}
            <Button size="sm" variant="ghost" aria-label={`Move ${it.title} up`} onClick={() => move(i, -1)} disabled={i === 0}>↑</Button>
            <Button size="sm" variant="ghost" aria-label={`Move ${it.title} down`} onClick={() => move(i, 1)} disabled={i === items.length - 1}>↓</Button>
            <Button size="sm" variant="ghost" aria-label={`Remove ${it.title}`} onClick={() => setItems((xs) => xs.filter((x) => x.courseId !== it.courseId))}>✕</Button>
          </li>
        ))}
        {items.length === 0 && <li className="text-sm text-slate-500">No courses yet.</li>}
      </ol>
      <div className="mt-3 flex flex-wrap gap-2">
        <select aria-label="Add a course" value={pick} onChange={(e) => setPick(e.target.value)} className="h-10 min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900">
          <option value="">Add a course…</option>
          {options.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
        </select>
        <Button variant="secondary" disabled={!pick} onClick={() => {
          const c = options.find((o) => String(o.id) === pick);
          if (c) setItems((xs) => [...xs, { courseId: c.id, title: c.title, isRequired: true }]);
          setPick('');
        }}>Add</Button>
        <Button onClick={async () => {
          setMsg(null);
          try {
            await mutate(`${api}/${id}/courses`, 'PUT', { courses: items.map(({ courseId, isRequired }) => ({ courseId, isRequired })) });
            setMsg({ tone: 'success', text: 'Course list saved.' });
            onSaved();
          } catch (err) {
            setMsg({ tone: 'danger', text: /** @type {Error} */ (err).message });
          }
        }}>Save courses</Button>
      </div>
    </Card>
  );
}

/**
 * Curriculum editor: modules with one lesson per line (PUT /admin/courses/:id/modules).
 * @param {{ courseId: number, modules: any[], onSaved: () => void }} props
 */
export function ModulesEditor({ courseId, modules, onSaved }) {
  const [items, setItems] = useState(() => modules.map((m, i) => ({ key: `m${m.id ?? i}`, title: m.title, lessons: (m.lessons ?? []).join('\n') })));
  const [msg, setMsg] = useState(/** @type {{ tone: 'success' | 'danger', text: string } | null} */ (null));
  const update = (/** @type {string} */ key, /** @type {object} */ patch) => setItems((xs) => xs.map((x) => (x.key === key ? { ...x, ...patch } : x)));
  return (
    <Card className="p-5">
      <h3 className="mb-3 font-bold">Curriculum</h3>
      {msg && <Alert tone={msg.tone} className="mb-3">{msg.text}</Alert>}
      <ol className="space-y-3">
        {items.map((m, i) => (
          <li key={m.key} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
            <div className="flex gap-2">
              <input aria-label={`Module ${i + 1} title`} value={m.title} onChange={(e) => update(m.key, { title: e.target.value })} placeholder={`Module ${i + 1}`}
                className="h-10 min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold dark:border-slate-700 dark:bg-slate-900" />
              <Button size="sm" variant="ghost" aria-label="Remove module" onClick={() => setItems((xs) => xs.filter((x) => x.key !== m.key))}>✕</Button>
            </div>
            <textarea aria-label={`Module ${i + 1} lessons, one per line`} rows={3} value={m.lessons} onChange={(e) => update(m.key, { lessons: e.target.value })} placeholder="One lesson per line"
              className="mt-2 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900" />
          </li>
        ))}
      </ol>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => setItems((xs) => [...xs, { key: `n${Date.now()}`, title: '', lessons: '' }])}>Add module</Button>
        <Button onClick={async () => {
          setMsg(null);
          try {
            await mutate(`/admin/courses/${courseId}/modules`, 'PUT', {
              modules: items.filter((m) => m.title.trim()).map((m) => ({ title: m.title.trim(), lessons: m.lessons.split('\n').map((l) => l.trim()).filter(Boolean) })),
            });
            setMsg({ tone: 'success', text: 'Curriculum saved.' });
            onSaved();
          } catch (err) {
            setMsg({ tone: 'danger', text: /** @type {Error} */ (err).message });
          }
        }}>Save curriculum</Button>
      </div>
    </Card>
  );
}

/**
 * A user's course access and orders, with grant/revoke (POST/PATCH /admin/enrollments).
 * @param {{ user: any, onChange: () => void }} props
 */
export function UserAccess({ user, onChange }) {
  const courses = useApi(user.role === 'student' ? '/admin/courses?limit=100&sort=title' : null);
  const [pick, setPick] = useState('');
  const [err, setErr] = useState('');
  /** @type {any[]} */
  const options = (/** @type {any} */ (courses.data) ?? []).filter((c) => !user.enrollments.some((/** @type {any} */ e) => e.course_id === c.id && e.status === 'active'));
  const act = async (/** @type {() => Promise<unknown>} */ fn) => { setErr(''); try { await fn(); onChange(); } catch (e) { setErr(/** @type {Error} */ (e).message); } };
  if (user.role !== 'student') return null;
  return (
    <div className="space-y-6">
      <Card className="p-5">
        <h3 className="mb-3 font-bold">Course access</h3>
        {err && <Alert tone="danger" className="mb-3">{err}</Alert>}
        <ul className="space-y-2">
          {user.enrollments.map((/** @type {any} */ e) => (
            <li key={e.id} className="flex flex-wrap items-center gap-2 text-sm">
              <span className="min-w-0 flex-1 font-medium">{e.course_title}</span>
              <span className="text-xs text-slate-500">{e.source} · {formatDate(e.enrolled_at)}</span>
              <StatusBadge status={e.status} />
              <Button size="sm" variant="secondary" onClick={() => act(() => mutate(`/admin/enrollments/${e.id}`, 'PATCH', { status: e.status === 'active' ? 'revoked' : 'active' }))}>
                {e.status === 'active' ? 'Revoke' : 'Restore'}
              </Button>
            </li>
          ))}
          {user.enrollments.length === 0 && <li className="text-sm text-slate-500">Not enrolled in any course.</li>}
        </ul>
        <div className="mt-3 flex gap-2">
          <select aria-label="Grant a course" value={pick} onChange={(e) => setPick(e.target.value)} className="h-10 min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900">
            <option value="">Grant access to a course…</option>
            {options.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
          <Button variant="secondary" disabled={!pick} onClick={() => act(async () => { await mutate('/admin/enrollments', 'POST', { userId: user.id, courseId: Number(pick) }); setPick(''); })}>Grant</Button>
        </div>
      </Card>
      <Card className="p-5">
        <h3 className="mb-3 font-bold">Orders</h3>
        <ul className="space-y-2 text-sm">
          {user.orders.map((/** @type {any} */ o) => (
            <li key={o.id} className="flex flex-wrap items-center justify-between gap-2">
              <span>#{o.id} · {o.item_title}</span>
              <span className="flex items-center gap-2">{formatINR(o.total_paise)} <StatusBadge status={o.status} /></span>
            </li>
          ))}
          {user.orders.length === 0 && <li className="text-slate-500">No orders.</li>}
        </ul>
      </Card>
    </div>
  );
}

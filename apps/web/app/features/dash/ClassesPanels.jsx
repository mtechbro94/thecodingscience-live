import { useState } from 'react';
import { Badge, Button, Card } from '~/components/ui';
import { ConfirmButton, DataState, Drawer, FieldForm, Progress } from '~/components/dash';
import { mutate, useApi } from './useApi';
import { formatDate, formatDateTime } from '~/lib/format';

const MODES = /** @type {[string, string][]} */ ([['online', 'Online'], ['offline', 'In person'], ['hybrid', 'Hybrid']]);
const STATUSES = /** @type {[string, string][]} */ ([['open', 'Open for enrollment'], ['closed', 'Closed'], ['completed', 'Completed']]);
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** @type {import('~/components/dash/FieldForm.jsx').Field[]} */
const BATCH_FIELDS = [
  { name: 'name', label: 'Name', required: true, placeholder: 'January evening batch' },
  { name: 'startsAt', label: 'Starts', type: 'datetime', required: true },
  { name: 'schedule', label: 'Schedule', placeholder: 'Mon, Wed, Fri · 7 to 9 PM IST', nullable: true },
  { name: 'mode', label: 'Mode', type: 'select', options: MODES, required: true },
  { name: 'seats', label: 'Seats', type: 'number', hint: 'Leave empty for no limit.', nullable: true },
  { name: 'meetUrl', label: 'Class link', type: 'url', placeholder: 'https://meet.google.com/…', hint: 'Used for every class unless a class has its own link. Students see it only 15 minutes before a class.', nullable: true },
  { name: 'status', label: 'Status', type: 'select', options: STATUSES, required: true },
];

/** @param {{ status: string }} p */
function BatchStatus({ status }) {
  const tone = status === 'open' ? 'success' : status === 'closed' ? 'warning' : 'neutral';
  return <Badge tone={tone}>{status === 'open' ? 'Open' : status === 'closed' ? 'Closed' : 'Completed'}</Badge>;
}

/**
 * Batches of a course, each with its live class sessions. Staff create batches, add one class or a
 * weekly series, and close a batch when it is full or finished.
 * @param {{ base: string }} props
 */
export function BatchesPanel({ base }) {
  const { data, loading, error, reload } = useApi(`${base}/batches`);
  /** @type {any[]} */
  const batches = /** @type {any} */ (data) ?? [];
  const [editing, setEditing] = useState(/** @type {any} */ (null));
  const [addTo, setAddTo] = useState(/** @type {{ batch: any, series: boolean } | null} */ (null));
  const [formKey, setFormKey] = useState(0);
  const done = async () => { setEditing(null); setAddTo(null); setFormKey((k) => k + 1); await reload(); };
  const now = Date.now();

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <div className="space-y-4 lg:col-span-3">
        <DataState loading={loading && !data} error={error} onRetry={reload} empty={!batches.length} emptyText="No batches yet. Create the first one to start taking students into live classes.">
          {batches.map((b) => {
            const upcoming = b.sessions.filter((/** @type {any} */ s) => new Date(s.starts_at).getTime() + s.duration_min * 60_000 > now);
            return (
              <Card key={b.id} className="p-0">
                <div className="flex flex-wrap items-start justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <p className="font-bold">{b.name} <BatchStatus status={b.status} /></p>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                      Starts {formatDateTime(b.starts_at)}{b.schedule ? ` · ${b.schedule}` : ''} · {MODES.find((m) => m[0] === b.mode)?.[1]}
                    </p>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                      {b.enrolled} enrolled{b.seats != null ? ` · ${b.seats_left} of ${b.seats} seats left` : ''}{b.meet_url ? '' : ' · no class link yet'}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="secondary" onClick={() => setEditing(b)}>Edit</Button>
                    {b.enrolled === 0 && <ConfirmButton onConfirm={async () => { await mutate(`${base}/batches/${b.id}`, 'DELETE'); await reload(); }}>Delete</ConfirmButton>}
                  </div>
                </div>
                <div className="border-t border-slate-100 p-4 dark:border-slate-800">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-sm font-semibold">Classes <span className="font-normal text-slate-500">({upcoming.length} upcoming of {b.sessions.length})</span></h4>
                    <div className="flex gap-2">
                      <Button size="sm" variant="secondary" onClick={() => setAddTo({ batch: b, series: false })}>Add a class</Button>
                      <Button size="sm" variant="secondary" onClick={() => setAddTo({ batch: b, series: true })}>Add weekly classes</Button>
                    </div>
                  </div>
                  {upcoming.length === 0 ? <p className="text-sm text-slate-500">No upcoming classes.</p> : (
                    <ul className="divide-y divide-slate-100 text-sm dark:divide-slate-800">
                      {upcoming.slice(0, 8).map((/** @type {any} */ s) => (
                        <li key={s.id} className="flex items-center gap-3 py-2">
                          <span className="min-w-0 flex-1"><span className="font-medium">{s.title}</span>
                            <span className="block text-xs text-slate-500">{formatDateTime(s.starts_at)} · {s.duration_min} min{s.join_url ? ' · own link' : ''}{s.reminder_sent_at ? ' · reminder sent' : ''}</span></span>
                          <ConfirmButton onConfirm={async () => { await mutate(`${base}/sessions/${s.id}`, 'DELETE'); await reload(); }}>Remove</ConfirmButton>
                        </li>
                      ))}
                      {upcoming.length > 8 && <li className="py-2 text-xs text-slate-500">and {upcoming.length - 8} more</li>}
                    </ul>
                  )}
                </div>
              </Card>
            );
          })}
        </DataState>
      </div>
      <Card className="h-fit lg:col-span-2">
        <h3 className="mb-1 font-bold">New batch</h3>
        <p className="mb-3 text-sm text-slate-500">Open batches with seats left show on the course page, and students pick one at checkout.</p>
        <FieldForm key={formKey} submitLabel="Create batch" onSubmit={async (body) => { await mutate(`${base}/batches`, 'POST', { mode: 'online', status: 'open', ...body }); await done(); }}
          fields={BATCH_FIELDS} />
      </Card>

      <Drawer open={!!editing} title={editing ? `Edit ${editing.name}` : ''} onClose={() => setEditing(null)}>
        {editing && <FieldForm key={editing.id} row={editing} fields={BATCH_FIELDS} onSubmit={async (body) => { await mutate(`${base}/batches/${editing.id}`, 'PATCH', body); await done(); }} />}
      </Drawer>

      <Drawer open={!!addTo} title={addTo ? `${addTo.series ? 'Weekly classes' : 'New class'} · ${addTo.batch.name}` : ''} onClose={() => setAddTo(null)}>
        {addTo && !addTo.series && (
          <FieldForm key={`one-${addTo.batch.id}`} submitLabel="Add class" onSubmit={async (body) => { await mutate(`${base}/batches/${addTo.batch.id}/sessions`, 'POST', body); await done(); }} fields={[
            { name: 'title', label: 'Title', required: true, placeholder: 'Week 1: Variables and types' },
            { name: 'startsAt', label: 'Starts', type: 'datetime', required: true },
            { name: 'durationMin', label: 'Length (minutes)', type: 'number', placeholder: '120' },
            { name: 'joinUrl', label: 'Class link', type: 'url', hint: 'Only if this class uses a different link from the batch.' },
          ]} />
        )}
        {addTo?.series && (
          <FieldForm key={`series-${addTo.batch.id}`} submitLabel="Add classes" onSubmit={async (body) => {
            const { title, startsAt, durationMin, weeks, ...days } = body;
            const weekdays = DAYS.map((_d, i) => (days[`d${i}`] ? i : -1)).filter((i) => i >= 0);
            await mutate(`${base}/batches/${addTo.batch.id}/sessions/series`, 'POST', { title, startsAt, durationMin, weeks, weekdays });
            await done();
          }} fields={[
            { name: 'title', label: 'Title', required: true, placeholder: 'Class', hint: 'Numbered automatically: Class 1, Class 2…' },
            { name: 'startsAt', label: 'First class', type: 'datetime', required: true, hint: 'Its time of day is used for every class.' },
            { name: 'durationMin', label: 'Length (minutes)', type: 'number', placeholder: '120' },
            { name: 'weeks', label: 'Number of weeks', type: 'number', required: true },
            ...DAYS.map((d, i) => ({ name: `d${i}`, label: d, type: /** @type {const} */ ('checkbox') })),
          ]} />
        )}
      </Drawer>
    </div>
  );
}

/**
 * Enrolled students with batch, progress and certificate. Staff issue or revoke certificates by hand
 * (they are also issued automatically when a student finishes every recording).
 * @param {{ base: string, course: any }} props
 */
export function StudentsPanel({ base, course }) {
  const { data, loading, error, reload } = useApi(`${base}/students`);
  /** @type {any[]} */
  const rows = /** @type {any} */ (data) ?? [];
  const [busy, setBusy] = useState(0);
  const act = async (/** @type {number} */ id, /** @type {Promise<unknown>} */ p) => { setBusy(id); try { await p; await reload(); } finally { setBusy(0); } };

  return (
    <Card className="p-0">
      <DataState loading={loading && !data} error={error} onRetry={reload} empty={!rows.length} emptyText="No students enrolled yet.">
        <ul className="divide-y divide-slate-100 dark:divide-slate-800">
          {rows.map((s) => {
            const valid = s.certificate_code && !s.certificate_revoked_at;
            return (
              <li key={s.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 p-4 text-sm">
                <span className="min-w-0 flex-1 basis-56"><span className="font-semibold">{s.name}</span> <span className="break-all text-slate-500">{s.email}</span>
                  <span className="block text-xs text-slate-500">{s.batch_name ?? 'No batch'} · joined {formatDate(s.enrolled_at)}</span></span>
                <span className="w-40"><Progress value={s.progress_pct} label={`${s.progress_pct}% watched`} /></span>
                <span className="flex flex-wrap items-center gap-2">
                  {valid ? (
                    <>
                      <a href={`/verify/${s.certificate_code}`} target="_blank" rel="noreferrer" className="font-mono text-xs text-brand-700 hover:underline dark:text-brand-300">{s.certificate_code}</a>
                      <ConfirmButton onConfirm={() => act(s.id, mutate(`${base}/certificates/${s.id}`, 'DELETE'))}>Revoke</ConfirmButton>
                    </>
                  ) : course.certificate === false ? <span className="text-xs text-slate-500">No certificate for this course</span> : (
                    <Button size="sm" variant="secondary" disabled={busy === s.id} onClick={() => act(s.id, mutate(`${base}/certificates`, 'POST', { userId: s.id }))}>
                      {s.certificate_revoked_at ? 'Re-issue certificate' : 'Issue certificate'}
                    </Button>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      </DataState>
    </Card>
  );
}

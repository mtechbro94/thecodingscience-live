import { useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router';
import { CalendarClock, Mail, MessageCircle, MoveRight, NotebookPen, Phone, Plus, Sparkles, UserPlus } from 'lucide-react';
import { LEAD_SOURCES, LEAD_STAGES } from '@tcs/shared';
import { Alert, Button, Card } from '~/components/ui';
import { DataState, DataTable, DashHeader, Drawer, FieldForm, ListToolbar, Pager, Tabs } from '~/components/dash';
import { ApiRequestError } from '~/lib/api';
import { mutate, qs, useApi } from '~/features/dash/useApi';
import { useLiveEvent } from '~/features/realtime/socket';
import { formatDate, formatDateTime } from '~/lib/format';
import { cn } from '~/lib/cn';

const STAGE_LABEL = /** @type {Record<string, string>} */ ({
  new: 'New', contacted: 'Contacted', demo_scheduled: 'Demo scheduled', demo_done: 'Demo done', enrolled: 'Enrolled', lost: 'Lost',
});
const STAGE_TONE = /** @type {Record<string, string>} */ ({
  new: 'bg-amber-50 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200',
  contacted: 'bg-brand-50 text-brand-700 dark:bg-brand-900/50 dark:text-brand-200',
  demo_scheduled: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-200',
  demo_done: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200',
  enrolled: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  lost: 'bg-red-50 text-red-700 dark:bg-red-900/40 dark:text-red-300',
});
const SOURCE_LABEL = /** @type {Record<string, string>} */ ({
  demo_form: 'Demo form', phone: 'Phone call', whatsapp: 'WhatsApp', walk_in: 'Walk-in', referral: 'Referral', other: 'Other',
});

/** @param {{ stage: string }} props */
function StageBadge({ stage }) {
  return <span className={cn('inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold', STAGE_TONE[stage])}>{STAGE_LABEL[stage] ?? stage}</span>;
}

/** What happens next for a lead, shown in the list. @param {{ lead: any }} props */
function NextStep({ lead }) {
  if (lead.stage === 'demo_scheduled' && lead.demo_at) return <span>Demo {formatDateTime(lead.demo_at, 'en')}</span>;
  if (lead.follow_up_at && !['enrolled', 'lost'].includes(lead.stage)) {
    return <span className={cn(lead.follow_up_due && 'font-semibold text-red-600 dark:text-red-400')}>{lead.follow_up_due ? 'Overdue · ' : 'Follow up '}{formatDateTime(lead.follow_up_at, 'en')}</span>;
  }
  return <span className="text-slate-400">—</span>;
}

/** wa.me wants digits with the country code; 10-digit Indian numbers get 91. @param {string} phone */
const waNumber = (phone) => {
  const d = phone.replace(/\D/g, '');
  return d.length === 10 ? `91${d}` : d.replace(/^0+/, '');
};

/** Message text from an API error, or a fallback. @param {unknown} e */
const errorText = (e) => (e instanceof ApiRequestError ? Object.values(e.fields ?? {})[0]?.[0] ?? e.message : 'Something went wrong. Try again.');

/**
 * Stage buttons. Moving to "Demo scheduled" asks for the demo time if none is set; "Lost" asks for a reason.
 * @param {{ lead: any, onSaved: () => void }} props
 */
function StageControl({ lead, onSaved }) {
  const [pending, setPending] = useState(/** @type {string | null} */ (null));
  const [extra, setExtra] = useState('');
  const [err, setErr] = useState('');
  const save = async (/** @type {string} */ stage, /** @type {Record<string, unknown>} */ more = {}) => {
    setErr('');
    try {
      await mutate(`/admin/leads/${lead.id}`, 'PATCH', { stage, ...more });
      setPending(null);
      setExtra('');
      onSaved();
    } catch (e) { setErr(errorText(e)); }
  };
  const pick = (/** @type {string} */ stage) => {
    if (stage === lead.stage) return;
    if (stage === 'lost' || (stage === 'demo_scheduled' && !lead.demo_at)) { setPending(stage); setExtra(''); return; }
    void save(stage);
  };
  return (
    <section aria-labelledby="stage-h">
      <h3 id="stage-h" className="text-sm font-bold">Stage</h3>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Move to stage">
        {LEAD_STAGES.map((s) => (
          <button key={s} type="button" aria-pressed={lead.stage === s} onClick={() => pick(s)}
            className={cn('h-9 rounded-full px-3 text-sm font-semibold ring-1 transition-colors',
              lead.stage === s ? 'bg-brand-300 text-slate-950 ring-brand-300' : 'bg-white text-slate-700 ring-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-700 dark:hover:bg-slate-800')}>
            {STAGE_LABEL[s]}
          </button>
        ))}
      </div>
      {pending && (
        <form className="mt-3 flex flex-wrap items-end gap-2 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60"
          onSubmit={(e) => { e.preventDefault(); void save(pending, pending === 'lost' ? { lostReason: extra } : { demoAt: extra ? new Date(extra).toISOString() : '' }); }}>
          <label className="min-w-0 flex-1 text-sm font-medium">
            {pending === 'lost' ? 'Why was it lost?' : 'Demo date and time'}
            {pending === 'lost'
              ? <input autoFocus value={extra} onChange={(e) => setExtra(e.target.value)} placeholder="e.g. Price, timing, joined elsewhere" maxLength={300}
                className="mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950" />
              : <input autoFocus type="datetime-local" value={extra} onChange={(e) => setExtra(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950" />}
          </label>
          <Button type="submit" disabled={!extra.trim()}>Move to {STAGE_LABEL[pending]}</Button>
          <Button variant="ghost" onClick={() => setPending(null)}>Cancel</Button>
        </form>
      )}
      {err && <Alert tone="danger" className="mt-3">{err}</Alert>}
    </section>
  );
}

/** One line of the timeline. @param {{ a: any }} props */
function ActivityLine({ a }) {
  const Icon = a.kind === 'note' ? NotebookPen : a.kind === 'stage' ? MoveRight : a.kind === 'created' ? Sparkles : CalendarClock;
  return (
    <li className="flex gap-3">
      <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"><Icon aria-hidden="true" className="size-3.5" /></span>
      <div className="min-w-0 text-sm">
        {a.kind === 'stage'
          ? <p><span className="font-semibold">{STAGE_LABEL[a.from_stage] ?? 'New'}</span> → <span className="font-semibold">{STAGE_LABEL[a.to_stage]}</span>{a.body && <span className="text-slate-600 dark:text-slate-400"> · {a.body}</span>}</p>
          : <p className="whitespace-pre-line">{a.body}</p>}
        <p className="text-xs text-slate-500">{a.actor_name ?? 'System'} · {formatDateTime(a.created_at, 'en')}</p>
      </div>
    </li>
  );
}

/** @param {{ id: number, courses: [number, string][], admins: [number, string][], onChanged: () => void }} props */
function LeadDetail({ id, courses, admins, onChanged }) {
  const { data, loading, error, reload } = useApi(`/admin/leads/${id}`);
  const lead = /** @type {any} */ (data);
  const [note, setNote] = useState('');
  const [err, setErr] = useState('');
  useLiveEvent('lead.updated', (/** @type {any} */ e) => { if (e?.id === id) void reload(); });
  const saved = () => { void reload(); onChanged(); };
  const addNote = async () => {
    setErr('');
    try { await mutate(`/admin/leads/${id}/notes`, 'POST', { body: note }); setNote(''); saved(); } catch (e) { setErr(errorText(e)); }
  };
  return (
    <DataState loading={loading && !lead} error={error} onRetry={reload} empty={!lead}>
      {lead && (
        <div className="space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2"><StageBadge stage={lead.stage} /><span className="text-xs text-slate-500">{SOURCE_LABEL[lead.source]} · added {formatDate(lead.created_at)}</span></div>
            <p className="mt-2 font-semibold">{lead.course_title ?? 'No course yet'}</p>
            <p className="text-sm text-slate-600 dark:text-slate-400">{[lead.email, lead.phone].filter(Boolean).join(' · ')}</p>
            {lead.preferred_time && <p className="mt-1 text-sm"><span className="font-medium">Prefers:</span> {lead.preferred_time}</p>}
            {lead.message && <p className="mt-2 whitespace-pre-line rounded-xl bg-slate-50 p-3 text-sm dark:bg-slate-800/60">{lead.message}</p>}
            {lead.stage === 'enrolled' && lead.enrolled_at && <p className="mt-2 text-sm font-semibold text-emerald-700 dark:text-emerald-400">Enrolled {formatDate(lead.enrolled_at)}</p>}
            {lead.stage === 'lost' && lead.lost_reason && <p className="mt-2 text-sm text-red-700 dark:text-red-400">Lost: {lead.lost_reason}</p>}
          </div>

          <div className="flex flex-wrap gap-2">
            {lead.phone && <a href={`tel:${lead.phone.replace(/[^\d+]/g, '')}`} className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand-300 px-4 text-sm font-semibold text-slate-950 hover:bg-brand-200"><Phone aria-hidden="true" className="size-4" />Call</a>}
            {lead.phone && (
              <a href={`https://wa.me/${waNumber(lead.phone)}?text=${encodeURIComponent(`Hi ${lead.name.split(' ')[0]}, this is The Coding Science about your free demo class${lead.course_title ? ` for ${lead.course_title}` : ''}.`)}`}
                target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#1fa855] px-4 text-sm font-semibold text-white hover:bg-[#178a45]"><MessageCircle aria-hidden="true" className="size-4" />WhatsApp</a>
            )}
            {lead.email && <a href={`mailto:${lead.email}`} className="inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold ring-1 ring-slate-200 hover:bg-slate-50 dark:ring-slate-700 dark:hover:bg-slate-800"><Mail aria-hidden="true" className="size-4" />Email</a>}
          </div>

          <StageControl lead={lead} onSaved={saved} />

          <section aria-labelledby="plan-h">
            <h3 id="plan-h" className="mb-2 text-sm font-bold">Schedule and owner</h3>
            <FieldForm key={lead.updated_at} row={lead} submitLabel="Save" onSubmit={async (b) => { await mutate(`/admin/leads/${id}`, 'PATCH', b); saved(); }} fields={[
              { name: 'demoAt', label: 'Demo date and time', type: 'datetime', nullable: true },
              { name: 'followUpAt', label: 'Next follow-up', type: 'datetime', nullable: true },
              { name: 'courseId', label: 'Course', type: 'select', options: courses, nullable: true },
              { name: 'assignedTo', label: 'Owner', type: 'select', options: admins, nullable: true },
            ]} />
          </section>

          <section aria-labelledby="notes-h">
            <h3 id="notes-h" className="text-sm font-bold">Notes and history</h3>
            <form className="mt-2 space-y-2" onSubmit={(e) => { e.preventDefault(); void addNote(); }}>
              <label htmlFor="lead-note" className="sr-only">Add a note</label>
              <textarea id="lead-note" value={note} onChange={(e) => setNote(e.target.value)} rows={2} maxLength={2000} placeholder="What happened on the call?"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950" />
              <Button type="submit" size="sm" variant="secondary" disabled={!note.trim()}>Add note</Button>
            </form>
            {err && <Alert tone="danger" className="mt-2">{err}</Alert>}
            <ol className="mt-4 space-y-4">{lead.activities.map((/** @type {any} */ a) => <ActivityLine key={a.id} a={a} />)}</ol>
          </section>
        </div>
      )}
    </DataState>
  );
}

/** Demo-lead pipeline: demo-class requests and enquiries, from first contact to enrolment. */
export default function AdminLeads() {
  const [params, setParams] = useSearchParams();
  const { id } = useParams();
  const navigate = useNavigate();
  const [adding, setAdding] = useState(false);
  const stage = params.get('stage') ?? '';
  const due = params.get('due') === '1';
  const path = `/admin/leads${qs({ stage, due: due ? '1' : '', open: !stage && !due ? '1' : '', q: params.get('q'), courseId: params.get('courseId'), page: params.get('page') })}`;
  const { data, meta, loading, error, reload } = useApi(path);
  const courseList = useApi('/admin/courses?limit=100&sort=title');
  const adminList = useApi('/admin/users?role=admin&limit=100');
  useLiveEvent(['lead.new', 'lead.updated'], () => { void reload(); });

  /** @type {[number, string][]} */
  const courses = (/** @type {any[]} */ (courseList.data) ?? []).map((c) => [c.id, c.title]);
  /** @type {[number, string][]} */
  const admins = (/** @type {any[]} */ (adminList.data) ?? []).map((u) => [u.id, u.name]);
  const counts = meta?.counts ?? {};
  const rows = /** @type {any[]} */ (data) ?? [];
  const tab = due ? 'due' : stage || 'all';
  const open = (/** @type {number | null} */ leadId) => navigate({ pathname: leadId ? `/admin/leads/${leadId}` : '/admin/leads', search: params.toString() });
  const openCount = ['new', 'contacted', 'demo_scheduled', 'demo_done'].reduce((n, s) => n + (counts[s] ?? 0), 0);

  return (
    <>
      <DashHeader title="Leads" subtitle="Demo-class requests and enquiries, from first contact to enrolment. Paid enrolments close their lead automatically."
        actions={<Button onClick={() => setAdding(true)}><Plus aria-hidden="true" className="size-4" />Add lead</Button>} />
      <Tabs value={tab} onChange={(t) => {
        const next = new URLSearchParams(params);
        next.delete('page'); next.delete('stage'); next.delete('due');
        if (t === 'due') next.set('due', '1'); else if (t !== 'all') next.set('stage', t);
        setParams(next);
      }} tabs={[
        { id: 'all', label: 'Open', count: openCount },
        { id: 'due', label: 'Follow-ups due', count: counts.due },
        ...LEAD_STAGES.map((s) => ({ id: s, label: STAGE_LABEL[s], count: counts[s] })),
      ]} />
      <ListToolbar placeholder="Name, email or phone" filters={courses.length ? [{ name: 'courseId', label: 'Course', options: courses.map(([v, l]) => [String(v), l]) }] : []} />
      <DataState loading={loading && !data} error={error} onRetry={reload} empty={!rows.length}
        emptyText={due ? 'No follow-ups due. Nice.' : 'No leads here yet. Demo-class requests from course pages land here.'}>
        <DataTable rows={rows} onRowClick={(r) => open(r.id)} columns={[
          { key: 'name', label: 'Name', render: (r) => r.name },
          { key: 'course', label: 'Course', render: (r) => r.course_title ?? '—' },
          { key: 'stage', label: 'Stage', render: (r) => <StageBadge stage={r.stage} /> },
          { key: 'next', label: 'Next step', render: (r) => <NextStep lead={r} /> },
          { key: 'source', label: 'Source', render: (r) => SOURCE_LABEL[r.source] ?? r.source, className: 'hidden lg:table-cell' },
          { key: 'created', label: 'Added', render: (r) => formatDate(r.created_at), className: 'hidden lg:table-cell' },
        ]} />
        <Pager meta={meta} />
      </DataState>

      <Drawer open={!!id} title={rows.find((r) => r.id === Number(id))?.name ?? 'Lead'} onClose={() => open(null)} wide>
        {id && <LeadDetail key={id} id={Number(id)} courses={courses} admins={admins} onChanged={reload} />}
      </Drawer>

      <Drawer open={adding} title="Add a lead" onClose={() => setAdding(false)}>
        <p className="mb-4 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400"><UserPlus aria-hidden="true" className="size-4" />For enquiries by phone, WhatsApp or in person. You become the owner.</p>
        <FieldForm submitLabel="Add lead" onSubmit={async (b) => {
          const res = await mutate('/admin/leads', 'POST', b);
          setAdding(false);
          void reload();
          open(res.data.id);
        }} fields={[
          { name: 'name', label: 'Name', required: true },
          { name: 'phone', label: 'Phone', type: 'text', placeholder: '+91 98765 43210' },
          { name: 'email', label: 'Email', type: 'email' },
          { name: 'courseId', label: 'Course', type: 'select', options: courses },
          { name: 'source', label: 'Where did they come from?', type: 'select', options: LEAD_SOURCES.filter((s) => s !== 'demo_form').map((s) => [s, SOURCE_LABEL[s]]), required: true },
          { name: 'preferredTime', label: 'Preferred time' },
          { name: 'message', label: 'Notes from the enquiry', type: 'textarea' },
        ]} />
      </Drawer>
    </>
  );
}

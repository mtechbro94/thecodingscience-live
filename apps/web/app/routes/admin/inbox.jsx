import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { APPLICATION_STATUSES, MESSAGE_STATUSES, REVIEW_STATUSES } from '@tcs/shared';
import { Alert, Button, Card } from '~/components/ui';
import { DataState, DashHeader, Pager, StatusBadge, Tabs } from '~/components/dash';
import { api } from '~/lib/api';
import { mutate, qs, useApi } from '~/features/dash/useApi';
import { formatDate } from '~/lib/format';

/** Contact messages, internship + trainer applications and course reviews in one inbox. */
export default function AdminInbox() {
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') ?? 'messages';
  const kind = params.get('kind') ?? 'internship';
  const status = params.get('status') ?? '';
  const page = params.get('page');
  const msgKind = params.get('msgKind') ?? '';
  const path = tab === 'messages' ? `/admin/messages${qs({ status, page, kind: msgKind })}`
    : tab === 'applications' ? `/admin/applications${qs({ kind, status, page })}`
      : `/admin/reviews${qs({ status: status || 'pending', page })}`;
  const { data, meta, loading, error, reload } = useApi(path);
  const [err, setErr] = useState('');
  /** @type {any[]} */
  const rows = /** @type {any} */ (data) ?? [];
  const statuses = tab === 'messages' ? MESSAGE_STATUSES : tab === 'applications' ? APPLICATION_STATUSES : REVIEW_STATUSES;

  const set = (/** @type {Record<string, string>} */ next) => setParams({ tab, ...(tab === 'applications' ? { kind } : {}), ...(tab === 'messages' && msgKind ? { msgKind } : {}), ...next });
  const update = async (/** @type {string} */ url, /** @type {object} */ body) => {
    setErr('');
    try { await mutate(url, 'PATCH', body); void reload(); } catch (e) { setErr(/** @type {Error} */ (e).message); }
  };

  return (
    <>
      <DashHeader title="Inbox" />
      <Tabs value={tab} onChange={(t) => setParams({ tab: t })} tabs={[{ id: 'messages', label: 'Messages' }, { id: 'applications', label: 'Applications' }, { id: 'reviews', label: 'Reviews' }]} />
      <div className="mb-4 flex flex-wrap gap-2">
        {tab === 'applications' && (
          <select aria-label="Application type" value={kind} onChange={(e) => setParams({ tab, kind: e.target.value })} className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900">
            <option value="internship">Internship applications</option>
            <option value="trainer">Trainer applications</option>
          </select>
        )}
        {tab === 'messages' && (
          <select aria-label="Message type" value={msgKind} onChange={(e) => setParams({ tab, ...(e.target.value ? { msgKind: e.target.value } : {}) })} className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900">
            <option value="">All messages</option>
            <option value="demo">Demo class requests</option>
            <option value="contact">Contact form</option>
          </select>
        )}
        <select aria-label="Status" value={tab === 'reviews' ? status || 'pending' : status} onChange={(e) => set({ status: e.target.value })} className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm capitalize dark:border-slate-700 dark:bg-slate-900">
          {tab !== 'reviews' && <option value="">All statuses</option>}
          {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      {err && <Alert tone="danger" className="mb-4">{err}</Alert>}
      <DataState loading={loading} error={error} onRetry={reload} empty={!rows.length} emptyText="Nothing here.">
        <ul className="space-y-3">
          {rows.map((r) => (
            <li key={r.id}>
              <Card className="p-4">
                {tab === 'messages' && (
                  <>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div><p className="font-semibold">{r.kind === 'demo' && <span className="mr-2 rounded-full bg-accent-500/10 px-2 py-0.5 text-xs font-bold text-accent-600">Demo</span>}{r.subject || '(no subject)'}</p><p className="text-sm text-slate-500">{r.name} · <a className="hover:underline" href={`mailto:${r.email}`}>{r.email}</a>{r.phone && ` · ${r.phone}`} · {formatDate(r.created_at)}</p></div>
                      <StatusBadge status={r.status} />
                    </div>
                    {r.preferred_time && <p className="mt-2 text-sm"><span className="font-medium">Preferred time:</span> {r.preferred_time}</p>}
                    <p className="mt-2 whitespace-pre-line text-sm">{r.message}</p>
                    <div className="mt-3 flex gap-2">
                      {r.status === 'new' && <Button size="sm" variant="secondary" onClick={() => update(`/admin/messages/${r.id}`, { status: 'read' })}>Mark read</Button>}
                      {r.status !== 'replied' && <Button size="sm" variant="secondary" onClick={() => update(`/admin/messages/${r.id}`, { status: 'replied' })}>Mark replied</Button>}
                    </div>
                  </>
                )}
                {tab === 'applications' && (
                  <>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div><p className="font-semibold">{r.name} <span className="font-normal text-slate-500">for {r.opening_title ?? 'general application'}</span></p><p className="text-sm text-slate-500"><a className="hover:underline" href={`mailto:${r.email}`}>{r.email}</a>{r.phone && ` · ${r.phone}`} · {formatDate(r.created_at)}</p></div>
                      <StatusBadge status={r.status} />
                    </div>
                    <dl className="mt-2 grid gap-x-4 gap-y-1 text-sm sm:grid-cols-2">
                      {[['College', r.college], ['Year', r.year], ['Skills', r.skills ?? r.expertise], ['Experience', r.experience_years != null ? `${r.experience_years} years` : null], ['Education', r.education]]
                        .filter(([, v]) => v).map(([k, v]) => <div key={k}><dt className="inline text-slate-500">{k}: </dt><dd className="inline">{v}</dd></div>)}
                    </dl>
                    <p className="mt-2 flex flex-wrap gap-3 text-sm">
                      {[['GitHub', r.github], ['LinkedIn', r.linkedin], ['Portfolio', r.portfolio_url]].filter(([, v]) => v)
                        .map(([k, v]) => <a key={k} href={v} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-700 dark:text-brand-300">{k}</a>)}
                      {r.resume_media_id && <ResumeLink mediaId={r.resume_media_id} />}
                    </p>
                    {r.cover_letter && <p className="mt-2 whitespace-pre-line text-sm text-slate-600 dark:text-slate-400">{r.cover_letter}</p>}
                    <div className="mt-3 flex flex-wrap gap-2">
                      {APPLICATION_STATUSES.filter((s) => s !== r.status && s !== 'new').map((s) => (
                        <Button key={s} size="sm" variant="secondary" onClick={() => update(`/admin/applications/${r.id}`, { kind, status: s })}><span className="capitalize">{s}</span></Button>
                      ))}
                    </div>
                  </>
                )}
                {tab === 'reviews' && (
                  <>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div><p className="font-semibold"><span className="text-amber-500" aria-label={`${r.rating} stars`}>{'★'.repeat(r.rating)}</span> {r.course_title}</p><p className="text-sm text-slate-500">{r.user_name} · {formatDate(r.created_at)}</p></div>
                      <StatusBadge status={r.status} />
                    </div>
                    {r.body && <p className="mt-2 text-sm">{r.body}</p>}
                    <div className="mt-3 flex gap-2">
                      {r.status !== 'approved' && <Button size="sm" onClick={() => update(`/admin/reviews/${r.id}`, { status: 'approved' })}>Approve</Button>}
                      {r.status !== 'rejected' && <Button size="sm" variant="secondary" onClick={() => update(`/admin/reviews/${r.id}`, { status: 'rejected' })}>Reject</Button>}
                    </div>
                  </>
                )}
              </Card>
            </li>
          ))}
        </ul>
        <Pager meta={meta} />
      </DataState>
    </>
  );
}

/** Résumés are private: fetch a short-lived signed link, then open it. @param {{ mediaId: number }} props */
function ResumeLink({ mediaId }) {
  const [err, setErr] = useState('');
  async function open() {
    setErr('');
    const tab = window.open('about:blank', '_blank');
    try {
      const { data } = await api(`/media/${mediaId}/url`);
      if (tab) { tab.opener = null; tab.location.href = data.url; } else window.location.href = data.url;
    } catch (e) {
      tab?.close();
      setErr(/** @type {Error} */ (e).message);
    }
  }
  return (
    <>
      <button type="button" onClick={open} className="font-semibold text-brand-700 dark:text-brand-300">Résumé</button>
      {err && <span role="alert" className="text-danger">{err}</span>}
    </>
  );
}

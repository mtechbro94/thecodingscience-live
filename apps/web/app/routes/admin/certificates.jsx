import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { CERTIFICATE_KINDS } from '@tcs/shared';
import { Alert, Badge, Button, Card, Input } from '~/components/ui';
import { CERTIFICATE_TEMPLATE_META, CertificateTemplate } from '~/components/blocks';
import { DashHeader, DataState, DataTable, Drawer, ListToolbar, Pager } from '~/components/dash';
import { mutate, qs, useApi } from '~/features/dash/useApi';
import { formatDate } from '~/lib/format';

/** Sample records aligned with The Coding Science's actual programmes, courses, and educators. */
const TEMPLATE_SAMPLES = {
  course: {
    code: 'TCS-CC-2026-0001',
    kind: 'course',
    name: 'Summi Zargar',
    course_title: 'AI-205 · Machine Learning with Python',
    track_label: 'AI Innovators · Intermediate',
    duration: '12 weeks · 48 hrs',
    trainer_name: 'Er. Aaqib Mir',
    issued_at: '2026-12-16',
  },
  internship: {
    code: 'TCS-IN-2026-0001',
    kind: 'internship',
    name: 'Preeti Yadav',
    course_title: 'AI & Full-Stack Engineering Intern',
    domain: 'AI Engineering & Web Systems',
    duration: '01 Jun – 31 Jul 2026',
    issued_at: '2026-12-16',
  },
  program: {
    code: 'TCS-PC-2026-0001',
    kind: 'program',
    name: 'Sagar Ali',
    course_title: 'AI Innovators',
    track_label: 'Intermediate Pathway',
    duration: '6 courses · 288 hours',
    issued_at: '2026-12-16',
  },
  appreciation: {
    code: 'TCS-AP-2026-0001',
    kind: 'appreciation',
    name: 'Mehak Priya',
    course_title: 'AI Community Workshop & Mentorship',
    domain: 'Guest Mentor',
    issued_at: '2026-12-16',
  },
  participation: {
    code: 'TCS-PA-2026-0001',
    kind: 'participation',
    name: 'Sahil Kumar',
    course_title: 'Agentic AI BootCamp',
    venue: 'Online',
    duration: '2 days',
    issued_at: '2026-12-16',
  },
};

const EMPTY_FORM = {
  kind: 'course',
  userId: '',
  courseId: '',
  trackId: '',
  name: '',
  title: '',
  trackLabel: '',
  domain: '',
  period: '',
  venue: '',
  issuedAt: '',
  code: '',
};

/** Manage and issue all 5 certificate templates, plus live template preview. */
export default function AdminCertificates() {
  const [params] = useSearchParams();
  const list = useApi(`/admin/certificates${qs(Object.fromEntries(['q', 'kind', 'page'].map((k) => [k, params.get(k)])))}`);
  const settings = useApi('/settings/public');
  const usersRes = useApi('/admin/users?limit=100');
  const coursesRes = useApi('/courses?limit=100');
  const tracksRes = useApi('/tracks');

  const [previewCert, setPreviewCert] = useState(/** @type {any} */ (null));
  const [templateTab, setTemplateTab] = useState(/** @type {keyof typeof TEMPLATE_SAMPLES} */ ('course'));
  const [showTemplates, setShowTemplates] = useState(false);
  const [issueOpen, setIssueOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  /** @type {any[]} */
  const rows = /** @type {any} */ (list.data) ?? [];
  /** @type {any[]} */
  const users = /** @type {any} */ (usersRes.data) ?? [];
  /** @type {any[]} */
  const courses = /** @type {any} */ (coursesRes.data) ?? [];
  /** @type {any[]} */
  const tracks = /** @type {any} */ (tracksRes.data) ?? [];
  /** @type {any} */
  const pub = settings.data ?? {};
  const company = pub.company_name || 'The Coding Science';
  const cinNumber = pub.cin_number || null;
  const udyamNumber = pub.udyam_number || null;

  /** @param {string} userId */
  function pickUser(userId) {
    const u = users.find((x) => String(x.id) === userId);
    setForm((f) => ({ ...f, userId, name: u ? u.name : f.name }));
  }

  /** @param {string} courseId */
  function pickCourse(courseId) {
    const c = courses.find((x) => String(x.id) === courseId);
    setForm((f) => ({
      ...f,
      courseId,
      title: c ? c.title : f.title,
      period: c?.duration || f.period,
      trackLabel: c?.level ? c.level[0].toUpperCase() + c.level.slice(1) : f.trackLabel,
    }));
  }

  /** @param {string} trackId */
  function pickTrack(trackId) {
    const tr = tracks.find((x) => String(x.id) === trackId);
    setForm((f) => ({
      ...f,
      trackId,
      title: tr ? tr.name : f.title,
      trackLabel: tr?.badge ? `${tr.badge} Pathway` : f.trackLabel,
      period: tr ? [tr.course_count ? `${tr.course_count} courses` : '', tr.duration].filter(Boolean).join(' · ') : f.period,
    }));
  }

  /** @param {React.FormEvent} e */
  async function handleIssue(e) {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      const payload = {
        kind: form.kind,
        name: form.name,
        title: form.title,
        ...(form.userId ? { userId: Number(form.userId) } : {}),
        ...(form.courseId ? { courseId: Number(form.courseId) } : {}),
        ...(form.trackId ? { trackId: Number(form.trackId) } : {}),
        ...(form.trackLabel ? { trackLabel: form.trackLabel } : {}),
        ...(form.domain ? { domain: form.domain } : {}),
        ...(form.period ? { period: form.period } : {}),
        ...(form.venue ? { venue: form.venue } : {}),
        ...(form.issuedAt ? { issuedAt: form.issuedAt } : {}),
        ...(form.code ? { code: form.code } : {}),
      };
      const res = await mutate('/admin/certificates', 'POST', payload);
      setIssueOpen(false);
      setForm(EMPTY_FORM);
      void list.reload();
      setPreviewCert({ ...res.data, course_title: res.data.title, duration: res.data.period });
    } catch (e2) {
      setErr(/** @type {Error} */ (e2).message);
    } finally {
      setBusy(false);
    }
  }

  /** @param {number} id @param {'revoke' | 'reissue'} action */
  async function toggleStatus(id, action) {
    await mutate(`/admin/certificates/${id}/${action}`, 'POST');
    void list.reload();
  }

  return (
    <>
      <DashHeader
        title="Certificates"
        subtitle="Issue, verify, and preview all 5 certificate templates (Course, Internship, Program, Appreciation, Participation)."
        actions={
          <>
            <Button variant="secondary" onClick={() => setShowTemplates((s) => !s)}>
              {showTemplates ? 'Hide template gallery' : 'Preview 5 templates'}
            </Button>
            <Button onClick={() => { setErr(''); setIssueOpen(true); }}>Issue certificate</Button>
          </>
        }
      />

      {showTemplates && (
        <Card className="mb-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {CERTIFICATE_KINDS.map((k) => (
                <Button
                  key={k}
                  size="sm"
                  variant={templateTab === k ? 'primary' : 'secondary'}
                  onClick={() => setTemplateTab(k)}
                >
                  {CERTIFICATE_TEMPLATE_META[k].label}
                </Button>
              ))}
            </div>
            <span className="font-mono text-xs text-slate-500">Prefix: {CERTIFICATE_TEMPLATE_META[templateTab].codePrefix}-YYYY-XXXX</span>
          </div>
          <CertificateTemplate
            cert={TEMPLATE_SAMPLES[templateTab]}
            company={company}
            cinNumber={cinNumber}
            udyamNumber={udyamNumber}
          />
        </Card>
      )}

      <ListToolbar
        placeholder="Code, recipient name, or title"
        filters={[{
          name: 'kind',
          label: 'Template',
          options: CERTIFICATE_KINDS.map((k) => [k, CERTIFICATE_TEMPLATE_META[k].label]),
        }]}
      />

      <DataState loading={list.loading} error={list.error} onRetry={list.reload} empty={!rows.length} emptyText="No certificates issued yet.">
        <DataTable
          rows={rows}
          onRowClick={(r) => setPreviewCert({ ...r, course_title: r.title, duration: r.period })}
          columns={[
            { key: 'code', label: 'ID', render: (r) => <span className="font-mono text-xs font-semibold">{r.code}</span> },
            { key: 'kind', label: 'Template', render: (r) => <Badge>{CERTIFICATE_TEMPLATE_META[/** @type {keyof typeof CERTIFICATE_TEMPLATE_META} */ (r.kind)]?.label ?? r.kind}</Badge> },
            { key: 'name', label: 'Recipient', render: (r) => <span>{r.name}{r.user_email && <span className="block text-xs text-slate-500">{r.user_email}</span>}</span> },
            { key: 'title', label: 'Course / Program / Event' },
            { key: 'issued_at', label: 'Issued', render: (r) => formatDate(r.issued_at) },
            { key: 'revoked_at', label: 'Status', render: (r) => <Badge tone={r.revoked_at ? 'danger' : 'success'}>{r.revoked_at ? 'Revoked' : 'Valid'}</Badge> },
            {
              key: 'actions',
              label: '',
              render: (r) => (
                <div className="flex justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                  <Link to={`/verify/${r.code}`} target="_blank" className="text-xs font-semibold text-brand-600 hover:underline dark:text-brand-300">Verify</Link>
                  <button
                    type="button"
                    onClick={() => void toggleStatus(r.id, r.revoked_at ? 'reissue' : 'revoke')}
                    className="text-xs font-semibold text-slate-600 hover:underline dark:text-slate-300"
                  >
                    {r.revoked_at ? 'Re-issue' : 'Revoke'}
                  </button>
                </div>
              ),
            },
          ]}
        />
        <Pager meta={list.meta} />
      </DataState>

      <Drawer open={issueOpen} title="Issue certificate" onClose={() => setIssueOpen(false)}>
        <form onSubmit={handleIssue} className="space-y-4">
          {err && <Alert tone="danger">{err}</Alert>}
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Template type</span>
            <select
              value={form.kind}
              onChange={(e) => setForm((f) => ({ ...f, kind: e.target.value, courseId: '', trackId: '' }))}
              className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
            >
              {CERTIFICATE_KINDS.map((k) => (
                <option key={k} value={k}>{CERTIFICATE_TEMPLATE_META[k].label}</option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Link student account (optional)</span>
            <select
              value={form.userId}
              onChange={(e) => pickUser(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="">External / manual recipient…</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
              ))}
            </select>
          </label>
          {form.kind === 'course' && (
            <label className="block text-sm">
              <span className="mb-1 block font-medium">Link course (optional)</span>
              <select
                value={form.courseId}
                onChange={(e) => pickCourse(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="">Custom course title…</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </select>
            </label>
          )}
          {form.kind === 'program' && (
            <label className="block text-sm">
              <span className="mb-1 block font-medium">Link AI programme (optional)</span>
              <select
                value={form.trackId}
                onChange={(e) => pickTrack(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="">Custom program name…</option>
                {tracks.map((tr) => (
                  <option key={tr.id} value={tr.id}>{tr.name} ({tr.badge})</option>
                ))}
              </select>
            </label>
          )}
          <Input label="Recipient name" required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="e.g. Summi Zargar" />
          <Input
            label={form.kind === 'internship' ? 'Internship role' : form.kind === 'program' ? 'Program name' : form.kind === 'appreciation' ? 'Contribution or event' : form.kind === 'participation' ? 'Event / Bootcamp name' : 'Course title'}
            required
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            placeholder={form.kind === 'internship' ? 'AI & Full-Stack Engineering Intern' : form.kind === 'participation' ? 'Agentic AI BootCamp' : 'Machine Learning in Practice'}
          />
          {(form.kind === 'course' || form.kind === 'program') && (
            <Input label="Track (optional)" value={form.trackLabel} onChange={(e) => setForm((f) => ({ ...f, trackLabel: e.target.value }))} placeholder="e.g. AI Innovators · Intermediate" />
          )}
          {(form.kind === 'internship' || form.kind === 'appreciation') && (
            <Input label={form.kind === 'internship' ? 'Domain (optional)' : 'Role / context (optional)'} value={form.domain} onChange={(e) => setForm((f) => ({ ...f, domain: e.target.value }))} placeholder={form.kind === 'internship' ? 'AI Engineering & Web Systems' : 'Guest Mentor'} />
          )}
          <Input
            label={form.kind === 'internship' ? 'Internship period (optional)' : form.kind === 'program' ? 'Program length (optional)' : 'Duration / period (optional)'}
            value={form.period}
            onChange={(e) => setForm((f) => ({ ...f, period: e.target.value }))}
            placeholder={form.kind === 'internship' ? '01 Jun – 31 Jul 2026' : form.kind === 'program' ? '6 courses · 8 months' : '10 weeks'}
          />
          {form.kind === 'participation' && (
            <Input label="Venue (optional)" value={form.venue} onChange={(e) => setForm((f) => ({ ...f, venue: e.target.value }))} placeholder="Online" />
          )}
          <Input label="Completion / issue date (optional)" type="date" value={form.issuedAt} onChange={(e) => setForm((f) => ({ ...f, issuedAt: e.target.value }))} />
          <Input label="Custom Certificate ID (optional)" value={form.code} onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))} placeholder={`Leave blank for ${CERTIFICATE_TEMPLATE_META[/** @type {keyof typeof CERTIFICATE_TEMPLATE_META} */ (form.kind)].codePrefix}-2026-XXXX`} />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setIssueOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={busy}>{busy ? 'Issuing…' : 'Issue certificate'}</Button>
          </div>
        </form>
      </Drawer>

      <Drawer open={!!previewCert} title={previewCert ? `Certificate ${previewCert.code}` : ''} onClose={() => setPreviewCert(null)}>
        {previewCert && (
          <div className="space-y-4">
            <CertificateTemplate cert={previewCert} company={company} cinNumber={cinNumber} udyamNumber={udyamNumber} />
            <div className="flex flex-wrap gap-2">
              <Button to={`/verify/${previewCert.code}`}>Open verification / print PDF</Button>
              <Button variant="secondary" onClick={() => navigator.clipboard?.writeText(`${window.location.origin}/verify/${previewCert.code}`)}>Copy verify link</Button>
            </div>
          </div>
        )}
      </Drawer>
    </>
  );
}

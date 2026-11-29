import { useState } from 'react';
import { Card } from '~/components/ui';
import { ConfirmButton, FieldForm, Tabs } from '~/components/dash';
import { mutate } from './useApi';
import { formatDate } from '~/lib/format';

const PROVIDERS = /** @type {[string, string][]} */ ([['youtube', 'YouTube'], ['vimeo', 'Vimeo'], ['drive', 'Google Drive'], ['zoom', 'Zoom'], ['other', 'Other']]);

/**
 * Recordings, resources and announcements editor for one course. Used by trainers
 * (base "/trainer/courses/:id") and admins (base "/admin/courses/:id").
 * @param {{ base: string, course: any, onChange: () => void, roster?: any[] }} props
 */
export function CourseWorkspace({ base, course, onChange, roster }) {
  const [tab, setTab] = useState('recordings');
  const [formKey, setFormKey] = useState(0);
  const after = async (/** @type {Promise<unknown>} */ p) => { await p; setFormKey((k) => k + 1); onChange(); };

  return (
    <div>
      <Tabs value={tab} onChange={setTab} tabs={[
        { id: 'recordings', label: 'Recordings', count: course.recordings.length },
        { id: 'resources', label: 'Resources', count: course.resources.length },
        { id: 'announcements', label: 'Announcements', count: course.announcements.length },
        ...(roster ? [{ id: 'students', label: 'Students', count: roster.length }] : []),
      ]} />

      {tab === 'recordings' && (
        <div className="grid gap-6 lg:grid-cols-5">
          <Card className="p-0 lg:col-span-3">
            {course.recordings.length === 0 ? <p className="p-5 text-sm text-slate-500">No recordings yet.</p> : (
              <ol className="divide-y divide-slate-100 dark:divide-slate-800">
                {course.recordings.map((/** @type {any} */ r) => (
                  <li key={r.id} className="flex items-center gap-3 p-4 text-sm">
                    <span className="w-6 text-slate-400 tabular-nums">{r.position}</span>
                    <span className="min-w-0 flex-1"><a href={r.url} target="_blank" rel="noopener noreferrer" className="font-semibold hover:underline">{r.title}</a><span className="block text-xs text-slate-500">{r.provider} · {formatDate(r.created_at)}</span></span>
                    <ConfirmButton onConfirm={() => after(mutate(`${base}/recordings/${r.id}`, 'DELETE'))}>Delete</ConfirmButton>
                  </li>
                ))}
              </ol>
            )}
          </Card>
          <Card className="lg:col-span-2">
            <h3 className="mb-3 font-bold">Add a recording</h3>
            <FieldForm key={formKey} submitLabel="Add recording" onSubmit={(b) => after(mutate(`${base}/recordings`, 'POST', b))} fields={[
              { name: 'title', label: 'Title', required: true },
              { name: 'url', label: 'Link', type: 'url', required: true, placeholder: 'https://youtu.be/…', hint: 'Students get a notification.' },
              { name: 'provider', label: 'Provider', type: 'select', options: PROVIDERS, required: true },
            ]} />
          </Card>
        </div>
      )}

      {tab === 'resources' && (
        <div className="grid gap-6 lg:grid-cols-5">
          <Card className="p-0 lg:col-span-3">
            {course.resources.length === 0 ? <p className="p-5 text-sm text-slate-500">No resources yet.</p> : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {course.resources.map((/** @type {any} */ r) => (
                  <li key={r.id} className="flex items-center gap-3 p-4 text-sm">
                    <span className="min-w-0 flex-1"><a href={r.url} target="_blank" rel="noopener noreferrer" className="font-semibold hover:underline">{r.title}</a>{r.file_type && <span className="ml-2 text-xs uppercase text-slate-500">{r.file_type}</span>}</span>
                    <ConfirmButton onConfirm={() => after(mutate(`${base}/resources/${r.id}`, 'DELETE'))}>Delete</ConfirmButton>
                  </li>
                ))}
              </ul>
            )}
          </Card>
          <Card className="lg:col-span-2">
            <h3 className="mb-3 font-bold">Add a resource</h3>
            <FieldForm key={formKey} submitLabel="Add resource" onSubmit={(b) => after(mutate(`${base}/resources`, 'POST', b))} fields={[
              { name: 'title', label: 'Title', required: true },
              { name: 'mediaId', label: 'Upload a file', type: 'media', purpose: 'resource', hint: 'PDF, slides, a zip or a notebook, up to 50 MB.' },
              { name: 'url', label: 'Or paste a link', type: 'url', hint: 'A Drive, GitHub or other link. Use one or the other.' },
              { name: 'fileType', label: 'Type', placeholder: 'Detected from the file. Or pdf, zip, notebook…' },
            ]} />
          </Card>
        </div>
      )}

      {tab === 'announcements' && (
        <div className="grid gap-6 lg:grid-cols-5">
          <div className="space-y-3 lg:col-span-3">
            {course.announcements.length === 0 ? <Card><p className="text-sm text-slate-500">No announcements yet.</p></Card> : course.announcements.map((/** @type {any} */ a) => (
              <Card key={a.id} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <p className="font-semibold">{a.title}</p>
                  <ConfirmButton onConfirm={() => after(mutate(`${base}/announcements/${a.id}`, 'DELETE'))}>Delete</ConfirmButton>
                </div>
                <p className="mt-1 whitespace-pre-line text-sm text-slate-600 dark:text-slate-400">{a.body}</p>
                <p className="mt-2 text-xs text-slate-500">{a.author} · {formatDate(a.created_at)}</p>
              </Card>
            ))}
          </div>
          <Card className="lg:col-span-2">
            <h3 className="mb-3 font-bold">Post an announcement</h3>
            <FieldForm key={formKey} submitLabel="Post to students" onSubmit={(b) => after(mutate(`${base}/announcements`, 'POST', b))} fields={[
              { name: 'title', label: 'Title', required: true },
              { name: 'body', label: 'Message', type: 'textarea', required: true },
            ]} />
          </Card>
        </div>
      )}

      {tab === 'students' && roster && (
        <Card className="p-0">
          {roster.length === 0 ? <p className="p-5 text-sm text-slate-500">No students enrolled yet.</p> : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {roster.map((s) => (
                <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 p-4 text-sm">
                  <span><span className="font-semibold">{s.name}</span> <span className="text-slate-500">{s.email}</span></span>
                  <span className="text-slate-500">{s.completed}/{course.recordings.length} watched · joined {formatDate(s.enrolled_at)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}
    </div>
  );
}

import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Alert, Button, Card } from '~/components/ui';
import { ConfirmButton, DashHeader, DataState, FieldForm, StatusBadge } from '~/components/dash';
import { mutate, useApi } from '~/features/dash/useApi';

const FIELDS = /** @type {import('~/components/dash/FieldForm').Field[]} */ ([
  { name: 'title', label: 'Title', required: true },
  { name: 'excerpt', label: 'Short summary', type: 'textarea', hint: 'Shown on the blog list and in search results.' },
  { name: 'contentMd', label: 'Post (Markdown)', type: 'markdown', from: 'content_md' },
]);

/** Create or edit a trainer post. Published posts are read-only here. */
export default function TrainerBlogEdit() {
  const { id } = useParams();
  const isNew = !id;
  const navigate = useNavigate();
  const { data, loading, error, reload } = useApi(isNew ? null : `/trainer/blogs/${id}`);
  /** @type {any} */
  const post = data;
  const [notice, setNotice] = useState('');

  const body = (
    <>
      <nav aria-label="Breadcrumb" className="mb-2 text-sm"><Link to="/trainer/blog" className="text-brand-700 dark:text-brand-300">My posts</Link></nav>
      <DashHeader title={isNew ? 'New post' : post?.title ?? 'Post'} actions={post && <StatusBadge status={post.status} />} />
      {notice && <Alert tone="success" className="mb-4">{notice}</Alert>}
      {post?.status === 'published' ? (
        <Card><p className="text-sm">This post is live. <Link to={`/blog/${post.slug}`} className="font-semibold text-brand-700">View it</Link>. Ask an admin if it needs changes.</p></Card>
      ) : (
        <Card className="max-w-3xl">
          <FieldForm key={post?.updated_at ?? 'new'} fields={FIELDS} row={post} submitLabel={isNew ? 'Save draft' : 'Save'}
            onSubmit={async (b) => {
              if (isNew) {
                const res = await mutate('/trainer/blogs', 'POST', b);
                navigate(`/trainer/blog/${res.data.id}`, { replace: true });
              } else {
                await mutate(`/trainer/blogs/${id}`, 'PATCH', b);
                await reload();
              }
            }}
            footer={!isNew && post && (
              <>
                {post.status === 'draft'
                  ? <Button variant="secondary" onClick={async () => { await mutate(`/trainer/blogs/${id}`, 'PATCH', { submit: true }); setNotice('Sent for review. An admin will publish it.'); await reload(); }}>Send for review</Button>
                  : <Button variant="secondary" onClick={async () => { await mutate(`/trainer/blogs/${id}`, 'PATCH', { submit: false }); setNotice('Moved back to drafts.'); await reload(); }}>Back to draft</Button>}
                <ConfirmButton onConfirm={async () => { await mutate(`/trainer/blogs/${id}`, 'DELETE'); navigate('/trainer/blog'); }}>Delete</ConfirmButton>
              </>
            )} />
        </Card>
      )}
    </>
  );
  return isNew ? body : <DataState loading={loading} error={error} onRetry={reload} empty={!post}>{body}</DataState>;
}

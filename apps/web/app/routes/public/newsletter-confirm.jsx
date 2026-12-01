import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Alert } from '~/components/ui';
import { ensureCsrf } from '~/features/auth/session';
import { api } from '~/lib/api';

export const meta = () => [{ title: 'Confirm subscription · The Coding Science' }, { name: 'robots', content: 'noindex' }];

export default function NewsletterConfirm() {
  const [params] = useSearchParams();
  const [state, setState] = useState(/** @type {'working' | 'ok' | 'bad'} */ ('working'));
  useEffect(() => {
    const token = params.get('token');
    if (!token) return setState('bad');
    ensureCsrf()
      .then(() => api('/newsletter/confirm', { body: { token } }))
      .then((res) => setState(res.data.confirmed ? 'ok' : 'bad'))
      .catch(() => setState('bad'));
  }, [params]);
  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      {state === 'working' && <p role="status">Confirming…</p>}
      {state === 'ok' && <Alert tone="success">You're subscribed. Thanks!</Alert>}
      {state === 'bad' && <Alert tone="danger">This link is invalid or was already used.</Alert>}
      <Link to="/" className="mt-6 inline-block font-semibold text-brand-600 hover:underline">Back to home</Link>
    </div>
  );
}

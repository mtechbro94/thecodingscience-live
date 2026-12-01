import { useLocation } from 'react-router';
import { ResourcePage } from '~/features/admin/ResourcePage';
import { RESOURCES } from '~/features/admin/resources';

/** Generic admin resource screen; the config is chosen by the URL segment (/admin/coupons → coupons). */
export default function AdminResource() {
  const key = useLocation().pathname.split('/')[2] ?? '';
  const config = RESOURCES[key];
  if (!config) throw new Response('Not found', { status: 404 });
  return <ResourcePage key={key} config={config} />;
}

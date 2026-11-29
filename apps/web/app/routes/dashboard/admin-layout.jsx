import { useLoaderData } from 'react-router';
import { DashShell, DashLoading } from '~/components/layout/DashShell';
import { requireRole } from '~/features/auth/session';

export const meta = () => [{ title: 'Admin · The Coding Science' }, { name: 'robots', content: 'noindex' }];

/** Client-rendered area: the guard runs in the browser against GET /auth/me. @param {{ request: Request }} args */
export async function clientLoader({ request }) {
  return { user: await requireRole('admin', request) };
}

export const HydrateFallback = DashLoading;

export default function AdminLayout() {
  const { user } = useLoaderData();
  return <DashShell user={user} title="Admin" nav={[{ to: '/admin', label: 'Overview', end: true }, { to: '/admin/users', label: 'Users' }, { to: '/admin/courses', label: 'Courses' }, { to: '/admin/orders', label: 'Orders' }, { to: '/admin/blog', label: 'Blog' }, { to: '/admin/settings', label: 'Settings' }]} />;
}

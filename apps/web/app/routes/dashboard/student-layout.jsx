import { useLoaderData } from 'react-router';
import { DashShell, DashLoading } from '~/components/layout/DashShell';
import { requireRole } from '~/features/auth/session';

export const meta = () => [{ title: 'My learning · The Coding Science' }, { name: 'robots', content: 'noindex' }];

/** Client-rendered area: the guard runs in the browser against GET /auth/me. @param {{ request: Request }} args */
export async function clientLoader({ request }) {
  return { user: await requireRole('student', request) };
}

export const HydrateFallback = DashLoading;

const NAV = [{ to: '/dashboard', label: 'My learning', end: true }, { to: '/dashboard/orders', label: 'Orders' }, { to: '/dashboard/notifications', label: 'Notifications' }, { to: '/dashboard/profile', label: 'Profile' }];

export default function StudentLayout() {
  const { user } = useLoaderData();
  return <DashShell user={user} title="My learning" nav={NAV} />;
}

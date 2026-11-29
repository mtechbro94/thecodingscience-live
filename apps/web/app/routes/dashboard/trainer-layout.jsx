import { useLoaderData } from 'react-router';
import { DashShell, DashLoading } from '~/components/layout/DashShell';
import { requireRole } from '~/features/auth/session';

export const meta = () => [{ title: 'Trainer · The Coding Science' }, { name: 'robots', content: 'noindex' }];

/** Client-rendered area: the guard runs in the browser against GET /auth/me. @param {{ request: Request }} args */
export async function clientLoader({ request }) {
  return { user: await requireRole('trainer', request) };
}

export const HydrateFallback = DashLoading;

const NAV = [{ to: '/trainer', label: 'Dashboard', end: true }, { to: '/trainer/blog', label: 'My posts' }, { to: '/trainer/notifications', label: 'Notifications' }, { to: '/trainer/profile', label: 'Profile' }];

export default function TrainerLayout() {
  const { user } = useLoaderData();
  return <DashShell user={user} title="Trainer" nav={NAV} />;
}

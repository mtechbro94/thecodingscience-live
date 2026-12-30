import { useLoaderData } from 'react-router';
import { DashShell, DashLoading } from '~/components/layout/DashShell';
import { requireRole } from '~/features/auth/session';

export const meta = () => [{ title: 'Admin · The Coding Science' }, { name: 'robots', content: 'noindex' }];

/** Client-rendered area: the guard runs in the browser against GET /auth/me. @param {{ request: Request }} args */
export async function clientLoader({ request }) {
  return { user: await requireRole('admin', request) };
}

export const HydrateFallback = DashLoading;

const NAV = [
    { to: '/admin', label: 'Overview', end: true }, { to: '/admin/payments', label: 'Payments' }, { to: '/admin/orders', label: 'Orders' },
    { to: '/admin/leads', label: 'Leads' }, { to: '/admin/certificates', label: 'Certificates' },
    { to: '/admin/users', label: 'Users' }, { to: '/admin/courses', label: 'Courses' }, { to: '/admin/tracks', label: 'Career tracks' },
    { to: '/admin/combos', label: 'Combos' }, { to: '/admin/coupons', label: 'Coupons' }, { to: '/admin/blog', label: 'Blog' },
    { to: '/admin/inbox', label: 'Inbox' }, { to: '/admin/workshops', label: 'Workshops' }, { to: '/admin/internships', label: 'Internships' }, { to: '/admin/positions', label: 'Trainer openings' },
    { to: '/admin/team', label: 'Team' }, { to: '/admin/stories', label: 'Stories' }, { to: '/admin/content', label: 'Site content' }, { to: '/admin/settings', label: 'Settings' },
    { to: '/admin/audit-log', label: 'Audit log' },
  ];

export default function AdminLayout() {
  const { user } = useLoaderData();
  return <DashShell user={user} title="Admin" nav={NAV} />;
}

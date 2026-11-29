import { useOutletContext } from 'react-router';
import { Card } from '~/components/ui';

const COPY = {
  student: 'Your courses, recordings and orders will appear here.',
  trainer: 'Your courses, students and posts will appear here.',
  admin: 'Revenue, enrollments, the UPI queue and live activity will appear here.',
};

/** Placeholder landing page for each role until its dashboard phase ships. */
export default function Welcome() {
  const { user } = /** @type {{ user: import('~/features/auth/session').SessionUser }} */ (useOutletContext());
  return (
    <Card>
      <h1 className="text-2xl font-extrabold">Welcome, {user.name.split(' ')[0]}</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-400">{COPY[user.role]}</p>
    </Card>
  );
}

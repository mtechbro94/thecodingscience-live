import { Link } from 'react-router';
import { ExternalLink } from 'lucide-react';
import { Card } from '~/components/ui';
import { DashHeader, DataState, FieldForm } from '~/components/dash';
import { mutate, useApi } from '~/features/dash/useApi';
import { ProfileForm } from '../shared/profile.jsx';

/** Trainer profile: account details/avatar + public profile shown on the website. */
export default function TrainerProfile() {
  const me = useApi('/me/profile');
  const pub = useApi('/trainer/profile');
  /** @type {any} */
  const tp = pub.data;

  return (
    <>
      <DashHeader
        title="Trainer profile"
        subtitle="Update your account photo, specialization, bio and skills shown on your public trainer profile."
        actions={tp?.team_slug && tp?.is_listed ? (
          <Link
            to={`/trainers/${tp.team_slug}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:underline dark:text-brand-300"
          >
            View public profile <ExternalLink aria-hidden="true" className="size-4" />
          </Link>
        ) : undefined}
      />

      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
        <DataState loading={me.loading} error={me.error} onRetry={me.reload} empty={!me.data}>
          {me.data ? <ProfileForm profile={/** @type {any} */ (me.data)} /> : null}
        </DataState>

        <DataState loading={pub.loading} error={pub.error} onRetry={pub.reload} empty={!tp}>
          {tp && (
            <Card>
              <h2 className="text-lg font-bold">Public trainer profile</h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {tp.team_slug && tp.is_listed
                  ? 'Your primary specialization appears on the team card; your full bio and skills appear on your profile page.'
                  : 'Save your public details below. Once an admin links your account in Admin → Team, your profile appears on the Home and About pages.'}
              </p>
              <div className="mt-5">
                <FieldForm
                  key={`tp-${tp.specialization ?? ''}-${tp.experience_years ?? ''}-${(tp.expertise ?? []).length}`}
                  row={tp}
                  submitLabel="Save public profile"
                  onSubmit={async (body) => {
                    await mutate('/trainer/profile', 'PATCH', body);
                    await pub.reload();
                  }}
                  fields={[
                    {
                      name: 'specialization',
                      label: 'Primary specialization',
                      placeholder: 'e.g. AI, Machine Learning & Python',
                      hint: 'Shown as a single line under your name and photo on the Home and About pages.',
                      nullable: true,
                    },
                    {
                      name: 'education',
                      label: 'Education',
                      placeholder: 'e.g. M.Tech, Computer Science',
                      nullable: true,
                    },
                    {
                      name: 'experienceYears',
                      label: 'Years of experience',
                      type: 'number',
                      from: 'experience_years',
                      nullable: true,
                    },
                    {
                      name: 'bio',
                      label: 'Bio / About you',
                      type: 'textarea',
                      placeholder: 'Tell students and parents about your teaching style and experience…',
                      nullable: true,
                    },
                    {
                      name: 'expertise',
                      label: 'Skills & areas of expertise (one per line)',
                      type: 'list',
                      hint: 'Displayed as skill badges on your full trainer profile page.',
                    },
                  ]}
                />
              </div>
            </Card>
          )}
        </DataState>
      </div>
    </>
  );
}

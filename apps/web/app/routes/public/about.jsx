import { Button, Card } from '~/components/ui';
import { PageHeader } from '~/components/blocks';
import { seo } from '~/lib/seo';

export const meta = () => seo({ title: 'About us', path: '/about', description: 'Why The Coding Science exists and the team behind it.' });

// Static for now; moves to CMS content blocks (admin-editable, per locale) in the CMS phase.
const WHY = [
  ['Project-based learning', 'Learn by building real applications, not just watching videos.'],
  ['Expert mentorship', 'Guidance from industry professionals with years of experience in their fields.'],
  ['Industry certification', 'Certificates on completion that strengthen your resume.'],
  ['Career support', 'Resume reviews, interview preparation and placement assistance.'],
];
const TEAM = [
  ['Aaqib Rashid Mir', 'Founder & CEO (Director)'],
  ['Jaffar Hameed Bhat', 'Co-Founder & COO (Director)'],
];

export default function About() {
  return (
    <>
      <PageHeader title="About The Coding Science" />
      <div className="mx-auto max-w-5xl space-y-16 px-4 py-12 sm:px-6">
        <section className="space-y-4 text-lg leading-relaxed text-slate-700 dark:text-slate-300">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Our story</h2>
          <p>The Coding Science was founded to close the gap between traditional academic learning and what the industry actually needs.</p>
          <p>Our mission is simple: give people cutting-edge skills and turn their passion for technology into a career.</p>
        </section>
        <section aria-labelledby="why">
          <h2 id="why" className="text-2xl font-bold">Why learn with us</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            {WHY.map(([t, d]) => <Card key={t}><h3 className="font-bold">{t}</h3><p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{d}</p></Card>)}
          </div>
        </section>
        <section aria-labelledby="team">
          <h2 id="team" className="text-2xl font-bold">Meet the team</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {TEAM.map(([name, role]) => (
              <Card key={name} className="text-center">
                <div aria-hidden="true" className="mx-auto grid size-20 place-items-center rounded-full bg-brand-100 text-2xl font-extrabold text-brand-700 dark:bg-brand-900 dark:text-brand-200">
                  {name.split(' ').map((w) => w[0]).slice(0, 2).join('')}
                </div>
                <p className="mt-4 font-bold">{name}</p>
                <p className="text-sm text-slate-500">{role}</p>
              </Card>
            ))}
          </div>
        </section>
        <section className="rounded-card bg-brand-600 p-10 text-center text-white">
          <h2 className="text-2xl font-extrabold">Ready to join us?</h2>
          <p className="mt-2 text-brand-100">Take the first step towards your tech career.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button to="/courses" variant="secondary">View courses</Button>
            <Button to="/contact" className="bg-brand-800 hover:bg-brand-900">Contact us</Button>
          </div>
        </section>
      </div>
    </>
  );
}

import { Badge, Button, Card } from '~/components/ui';
import { seo } from '~/lib/seo';

export const meta = () =>
  seo({ description: 'Live, mentor-led courses in full stack development, Python, data science and AI, with career tracks and internships.' });

const PILLARS = [
  { title: 'Live, mentor-led classes', body: 'Learn in small batches with trainers who work in the industry, with recordings for every session.' },
  { title: 'Career tracks', body: 'Bundled courses that take you from your first line of code to a job-ready portfolio.' },
  { title: 'Internships', body: 'Teaching and industrial internships to turn what you learn into real experience.' },
];

const STEPS = ['Pick a course or career track', 'Enroll with Razorpay or UPI', 'Join live classes and build projects', 'Get placement and internship support'];

export default function Home() {
  return (
    <>
      <section className="relative overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_50%_0%,var(--color-brand-100),transparent)] dark:bg-[radial-gradient(60%_50%_at_50%_0%,var(--color-brand-900),transparent)]" />
        <div className="mx-auto max-w-7xl px-4 py-20 text-center sm:px-6 sm:py-28">
          <Badge>New batches every month</Badge>
          <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-extrabold tracking-tight sm:text-6xl">
            Learn to code with people who <span className="text-brand-600 dark:text-brand-400">do it for a living</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600 dark:text-slate-400">
            Live courses in full stack development, Python, data science and AI, with projects, mentorship and career support.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Button to="/courses" size="lg">Browse courses</Button>
            <Button to="/programs" size="lg" variant="secondary">See career tracks</Button>
          </div>
        </div>
      </section>

      <section aria-labelledby="pillars" className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
        <h2 id="pillars" className="sr-only">Why The Coding Science</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {PILLARS.map((p) => (
            <Card key={p.title}>
              <h3 className="text-lg font-bold">{p.title}</h3>
              <p className="mt-2 text-slate-600 dark:text-slate-400">{p.body}</p>
            </Card>
          ))}
        </div>
      </section>

      <section aria-labelledby="how" className="border-y border-slate-200 bg-white py-20 dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 id="how" className="text-3xl font-extrabold tracking-tight">How it works</h2>
          <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s} className="flex gap-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-600 font-bold text-white">{i + 1}</span>
                <p className="pt-2 font-medium">{s}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}

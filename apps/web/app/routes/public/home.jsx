import { useState } from 'react';
import { Link, useLoaderData } from 'react-router';
import { newsletterSchema } from '@tcs/shared';
import { Alert, Badge, Button, Card } from '~/components/ui';
import { CourseCard, TrackCard } from '~/components/blocks';
import { useApiForm } from '~/features/auth/useApiForm';
import { api } from '~/lib/api';
import { formatDate } from '~/lib/format';
import { loadOr } from '~/lib/loaders';
import { seo } from '~/lib/seo';

export const meta = () =>
  seo({ description: 'Live, mentor-led courses in full stack development, Python, data science and AI, with career tracks and internships.' });

export async function loader() {
  const [courses, tracks, stories, blogs, stats] = await Promise.all([
    loadOr('/courses?featured=true&limit=4', { data: [] }),
    loadOr('/tracks', { data: [] }),
    loadOr('/stories', { data: [] }),
    loadOr('/blogs?limit=3', { data: [] }),
    loadOr('/stats/public', { data: null }),
  ]);
  return { courses: courses.data, tracks: tracks.data.slice(0, 3), stories: stories.data, blogs: blogs.data, stats: stats.data };
}

export const headers = () => ({ 'Cache-Control': 'public, max-age=60, s-maxage=300, stale-while-revalidate=3600' });

/** @param {{ title: string, link?: { to: string, label: string }, children: import('react').ReactNode, id: string }} props */
function Section({ title, link, children, id }) {
  return (
    <section aria-labelledby={id} className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <div className="flex items-end justify-between gap-4">
        <h2 id={id} className="text-3xl font-extrabold tracking-tight">{title}</h2>
        {link && <Link to={link.to} className="text-sm font-semibold text-brand-600 hover:underline">{link.label} →</Link>}
      </div>
      <div className="mt-8">{children}</div>
    </section>
  );
}

function Newsletter() {
  const [done, setDone] = useState('');
  const { form, onSubmit, formError, fieldError, submitting } = useApiForm(newsletterSchema, async (values) => {
    setDone((await api('/newsletter', { body: values })).data.message);
  });
  return (
    <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
      <div className="rounded-card bg-brand-600 px-6 py-12 text-center text-white sm:px-12">
        <h2 className="text-2xl font-extrabold sm:text-3xl">New batches, free workshops, career tips</h2>
        <p className="mt-2 text-brand-100">One email a month. Unsubscribe any time.</p>
        {done ? <Alert tone="success" className="mx-auto mt-6 max-w-md">{done}</Alert> : (
          <form onSubmit={onSubmit} noValidate className="mx-auto mt-6 flex max-w-md flex-col gap-2 sm:flex-row">
            <label htmlFor="nl-email" className="sr-only">Email address</label>
            <input id="nl-email" type="email" placeholder="you@example.com" autoComplete="email" {...form.register('email')}
              className="h-12 flex-1 rounded-xl bg-white px-4 text-slate-900 placeholder:text-slate-400" aria-invalid={fieldError('email') ? true : undefined} />
            <button disabled={submitting} className="h-12 rounded-xl bg-slate-900 px-6 font-semibold hover:bg-slate-800">Subscribe</button>
          </form>
        )}
        {(fieldError('email') || formError) && <p className="mt-2 text-sm text-amber-200">{fieldError('email') || formError}</p>}
      </div>
    </section>
  );
}

const PILLARS = [
  { title: 'Live, mentor-led classes', body: 'Learn in small batches with trainers who work in the industry, with recordings for every session.' },
  { title: 'Career tracks', body: 'Bundled courses that take you from your first line of code to a job-ready portfolio.' },
  { title: 'Internships', body: 'Teaching and industrial internships to turn what you learn into real experience.' },
];

const STEPS = ['Pick a course or career track', 'Enroll with Razorpay or UPI', 'Join live classes and build projects', 'Get placement and internship support'];

export default function Home() {
  const { courses, tracks, stories, blogs, stats } = useLoaderData();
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
          {stats && (stats.students > 0 || stats.courses > 0) && (
            <dl className="mx-auto mt-14 flex max-w-xl justify-center gap-12">
              {[['Courses', stats.courses], ['Students', stats.students], ['Trainers', stats.trainers]].filter(([, n]) => Number(n) > 0).map(([label, n]) => (
                <div key={label}><dt className="text-sm text-slate-500">{label}</dt><dd className="text-3xl font-extrabold">{Number(n).toLocaleString('en-IN')}</dd></div>
              ))}
            </dl>
          )}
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

      {courses.length > 0 && (
        <Section id="featured" title="Featured courses" link={{ to: '/courses', label: 'All courses' }}>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{courses.map((/** @type {any} */ c) => <CourseCard key={c.id} course={c} />)}</div>
        </Section>
      )}

      {tracks.length > 0 && (
        <Section id="tracks" title="Career tracks" link={{ to: '/programs', label: 'All programs' }}>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{tracks.map((/** @type {any} */ t) => <TrackCard key={t.id} track={t} />)}</div>
        </Section>
      )}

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

      {stories.length > 0 && (
        <Section id="stories" title="Success stories">
          <div className="grid gap-6 md:grid-cols-3">
            {stories.map((/** @type {any} */ s) => (
              <Card key={s.id}>
                {s.rating && <p className="text-amber-500" aria-label={`${s.rating} out of 5`}>{'★'.repeat(s.rating)}</p>}
                <blockquote className="mt-3 text-slate-700 dark:text-slate-300">“{s.body}”</blockquote>
                <p className="mt-4 font-bold">{s.name}</p>
                {s.title && <p className="text-sm text-slate-500">{s.title}</p>}
              </Card>
            ))}
          </div>
        </Section>
      )}

      {blogs.length > 0 && (
        <Section id="blog" title="From the blog" link={{ to: '/blog', label: 'All posts' }}>
          <div className="grid gap-6 md:grid-cols-3">
            {blogs.map((/** @type {any} */ b) => (
              <Link key={b.id} to={`/blog/${b.slug}`} className="rounded-card bg-white p-6 ring-1 ring-slate-200 hover:ring-brand-300 dark:bg-slate-900 dark:ring-slate-800">
                <p className="text-xs text-slate-500">{formatDate(b.published_at)}</p>
                <p className="mt-2 font-bold">{b.title}</p>
                {b.excerpt && <p className="mt-1 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">{b.excerpt}</p>}
              </Link>
            ))}
          </div>
        </Section>
      )}

      <Newsletter />
    </>
  );
}

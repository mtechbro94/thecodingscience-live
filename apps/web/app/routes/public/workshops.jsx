import { ArrowRight, Calendar, Clock, ExternalLink, MapPin, Sparkles } from 'lucide-react';
import { useLoaderData } from 'react-router';
import { Cover, PageHeader } from '~/components/blocks';
import { Badge, Button, Card } from '~/components/ui';
import { useI18n } from '~/i18n';
import { loadOr } from '~/lib/loaders';
import { pageSeo } from '~/lib/seo';

/** @param {any} args */
export const meta = (args) => pageSeo(args, 'workshops.title', 'meta.workshops');

export async function loader() {
  return loadOr('/workshops', { data: [] });
}

export default function Workshops() {
  const { data } = useLoaderData();
  const { lp } = useI18n();

  return (
    <>
      <PageHeader
        photo="workshop"
        title="Monthly 2-Hour AI & Coding Workshops"
        intro="Focused, hands-on 2-hour live sessions every month. Learn a practical AI or coding skill, build something real during the session, and interact live with our mentors."
      >
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button to={lp('/contact?subject=Monthly+Workshop+Registration')} size="lg">
            Host or Join a Workshop
            <ArrowRight aria-hidden="true" className="size-4" />
          </Button>
          <Button
            to={lp('/services#school-ai-hackathons')}
            size="lg"
            variant="secondary"
            className="border-white/25 bg-white/10 text-white hover:bg-white/20 backdrop-blur-sm"
          >
            Book for Your School
          </Button>
        </div>
      </PageHeader>

      <div className="mx-auto max-w-7xl space-y-14 px-4 py-12 sm:px-6 sm:py-16">
        <div className="grid gap-4 rounded-2xl border border-brand-500/20 bg-brand-50/70 p-5 sm:grid-cols-3 sm:p-6 dark:border-brand-400/20 dark:bg-brand-950/30">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-700 dark:text-brand-300">Monthly Cadence</p>
            <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">Fresh topics every month tailored for students, educators, and builders.</p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-700 dark:text-brand-300">2-Hour Focused Format</p>
            <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">60 min live walkthrough + 45 min hands-on build + 15 min Q&amp;A.</p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-700 dark:text-brand-300">Open Registration</p>
            <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">Register individually or request a dedicated 2-hour campus workshop.</p>
          </div>
        </div>

        {data.length > 0 ? (
          <div className="grid gap-8 md:grid-cols-2">
            {data.map((/** @type {any} */ w) => {
              const externalUrl = w.registration_url && /^https?:\/\//i.test(w.registration_url) ? w.registration_url : null;
              return (
                <Card key={w.id} className="lift flex flex-col overflow-hidden p-0">
                  <div className="relative overflow-hidden">
                    <Cover src={w.poster_url} title={w.title} className="aspect-[16/9]" />
                    {w.fee_label && (
                      <span className="absolute right-3 top-3 rounded-md bg-accent-500 px-2.5 py-1 text-xs font-bold text-slate-950 shadow-sm">
                        {w.fee_label}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="brand">
                        <Sparkles aria-hidden="true" className="mr-1 size-3" />
                        2-Hour Workshop
                      </Badge>
                      {w.mode && <Badge tone="neutral">{w.mode}</Badge>}
                    </div>
                    <h2 className="mt-3 text-xl font-bold tracking-tight">{w.title}</h2>
                    {w.description && <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{w.description}</p>}

                    <dl className="mt-5 space-y-2 border-t border-slate-900/10 pt-4 text-xs text-slate-600 dark:border-white/10 dark:text-slate-300">
                      {w.event_date && (
                        <div className="flex items-center gap-2">
                          <Calendar aria-hidden="true" className="size-4 shrink-0 text-brand-600 dark:text-brand-300" />
                          <span>{w.event_date}</span>
                        </div>
                      )}
                      {w.time_slot && (
                        <div className="flex items-center gap-2">
                          <Clock aria-hidden="true" className="size-4 shrink-0 text-brand-600 dark:text-brand-300" />
                          <span>{w.time_slot}</span>
                        </div>
                      )}
                      {w.mode && (
                        <div className="flex items-center gap-2">
                          <MapPin aria-hidden="true" className="size-4 shrink-0 text-brand-600 dark:text-brand-300" />
                          <span>{w.mode}</span>
                        </div>
                      )}
                    </dl>

                    <div className="mt-6">
                      {externalUrl ? (
                        <a
                          href={externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-800 dark:bg-brand-300 dark:text-slate-950"
                        >
                          Reserve Your Seat
                          <ExternalLink aria-hidden="true" className="size-4" />
                        </a>
                      ) : (
                        <Button to={lp(`/contact?subject=${encodeURIComponent(`Workshop: ${w.title}`)}`)} size="lg" className="w-full">
                          Reserve Your Seat
                          <ArrowRight aria-hidden="true" className="size-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card className="p-10 text-center">
            <p className="text-slate-600 dark:text-slate-400">Next month&apos;s 2-hour workshop poster will be announced shortly. Reach out to reserve early or host one at your campus.</p>
            <Button to={lp('/contact?subject=Monthly+Workshops')} className="mt-5">Contact Us</Button>
          </Card>
        )}
      </div>
    </>
  );
}

import { ArrowRight, Bot, Building2, Check, Code2, GraduationCap, Presentation, Sparkles, Trophy, Users } from 'lucide-react';
import { PageHeader } from '~/components/blocks';
import { Badge, Button, Card } from '~/components/ui';
import { useI18n } from '~/i18n';
import { pageSeo } from '~/lib/seo';

/** @param {any} args */
export const meta = (args) => pageSeo(args, 'services.title', 'meta.services');

const AUDIENCES = [
  {
    icon: Building2,
    title: 'Business Owners',
    desc: 'Automate repetitive workflows and launch fast, reliable web & mobile applications built for scale.',
  },
  {
    icon: GraduationCap,
    title: 'Schools & Colleges',
    desc: 'Host campus AI hackathons, modernize STEM labs, and deliver NEP-aligned AI readiness programs.',
  },
  {
    icon: Presentation,
    title: 'Teachers & Faculty',
    desc: 'Master practical AI workflows for lesson planning, personalized quizzes, grading support, and live demos.',
  },
  {
    icon: Users,
    title: 'Students & Youth',
    desc: 'Gain hands-on fluency in modern AI tools, research workflows, coding assistants, and real project building.',
  },
];

const SERVICES = [
  {
    id: 'business-automation',
    icon: Bot,
    badge: 'For Businesses',
    title: 'Business Automation',
    image: '/images/courses/aa-304-agentic-ai-engineering.webp',
    imageAlt: 'Automated AI workflows and system integrations',
    summary:
      'Eliminate manual bottlenecks across sales, operations, and customer support with tailored AI and workflow automation.',
    highlights: [
      'Automated lead capture, CRM updates, and WhatsApp / email follow-ups',
      'AI-assisted customer support bots grounded in your business docs',
      'Automated invoicing, attendance, reporting, and KPI dashboards',
      'Custom API & webhook integrations connecting your existing tools',
    ],
  },
  {
    id: 'web-app-development',
    icon: Code2,
    badge: 'For Businesses & Startups',
    title: 'Web & App Development for Businesses',
    image: '/images/courses/ai-203-full-stack-development-with-ai.webp',
    imageAlt: 'Modern full-stack web and mobile application architecture',
    summary:
      'High-converting websites, custom portals, booking platforms, and cross-platform apps engineered for speed and trust.',
    highlights: [
      'Custom responsive websites, landing pages, and e-commerce storefronts',
      'Full-stack web apps, admin dashboards, and role-based portals',
      'Secure payment gateway, authentication, and database architecture',
      'SEO-ready performance, analytics, and ongoing technical support',
    ],
  },
  {
    id: 'ai-training-teachers',
    icon: Presentation,
    badge: 'For Schools & Colleges',
    title: 'AI Training for Teachers',
    image: '/images/mentor-960.webp',
    imageAlt: 'Mentors leading an AI training session for educators',
    summary:
      'Practical, jargon-free faculty development workshops that turn AI into a reliable teaching co-pilot — not a classroom headache.',
    highlights: [
      'Faster lesson plans, visual explanations, and bilingual classroom material',
      'Generating differentiated worksheets, rubrics, and practice tests',
      'Designing AI-resilient assignments and spotting blind AI copying',
      'Hands-on live practice with real classroom scenarios and Q&A',
    ],
  },
  {
    id: 'ai-tools-workshops-students',
    icon: Sparkles,
    badge: 'For Students',
    title: 'AI Tools Workshops for Students',
    image: '/images/team-study-960.webp',
    imageAlt: 'Students collaborating with AI tools in a workshop',
    summary:
      'Interactive, hands-on bootcamps where students learn how to think with AI tools — from study productivity to building real projects.',
    highlights: [
      'Structured prompting, fact-checking, and avoiding hallucinations',
      'AI tools for coding, debugging, presentations, and exam revision',
      'Building a live mini-project or portfolio piece during the workshop',
      'Responsible, ethical AI habits for school and college success',
    ],
  },
  {
    id: 'school-ai-hackathons',
    icon: Trophy,
    badge: 'For Schools',
    title: 'School-Level AI Hackathons',
    image: '/images/workshop-960.webp',
    imageAlt: 'Students pitching solutions at a school AI hackathon',
    summary:
      'Complete end-to-end execution of exciting, mentored AI hackathons that spark creativity, teamwork, and problem-solving on campus.',
    highlights: [
      'Age-appropriate real-world problem statements (local & global themes)',
      'On-site / hybrid engineering mentors guiding student teams live',
      'Structured judging rubrics, live pitch demos, and winner evaluation',
      'Verified participation & merit certificates for every participant',
    ],
  },
];

const PROCESS = [
  {
    step: '01',
    title: 'Share Your Goal',
    body: 'Tell us whether you are a school, teacher, student group, or business owner via our quick contact form.',
  },
  {
    step: '02',
    title: 'Tailored Plan & Scope',
    body: 'Our engineering and education leads design a clear roadmap, timeline, and transparent quote within 24 hours.',
  },
  {
    step: '03',
    title: 'Hands-On Delivery',
    body: 'We ship your automation/app or run your workshop/hackathon live — with measurable outcomes and post-delivery support.',
  },
];

export default function Services() {
  const { lp } = useI18n();

  return (
    <>
      <PageHeader
        photo="workshop"
        title="Services & Institutional Solutions"
        intro="Practical AI, automation, and software engineering — built for businesses, schools, teachers, and students."
      >
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button to={lp('/contact?subject=Services+Consultation')} size="lg">
            Connect With Us
            <ArrowRight aria-hidden="true" className="size-4" />
          </Button>
          <Button
            to="#services-list"
            size="lg"
            variant="secondary"
            className="border-white/25 bg-white/10 text-white hover:bg-white/20 backdrop-blur-sm"
          >
            Explore Services
          </Button>
        </div>
      </PageHeader>

      <div className="mx-auto max-w-7xl space-y-20 px-4 py-14 sm:px-6 sm:py-20">
        {/* Who We Serve */}
        <section aria-labelledby="who-we-serve">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-700 dark:text-brand-300">Who we partner with</p>
            <h2 id="who-we-serve" className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              Built for Schools, Teachers, Businesses &amp; Students
            </h2>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {AUDIENCES.map((a) => {
              const Icon = a.icon;
              return (
                <Card key={a.title} className="flex flex-col p-6">
                  <span className="grid size-11 place-items-center rounded-xl bg-brand-100 text-brand-700 dark:bg-brand-400/15 dark:text-brand-300">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <h3 className="mt-4 text-lg font-semibold">{a.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{a.desc}</p>
                </Card>
              );
            })}
          </div>
        </section>

        {/* Core Services */}
        <section id="services-list" aria-labelledby="core-services" className="space-y-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-700 dark:text-brand-300">What we deliver</p>
            <h2 id="core-services" className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              Specialized Services That Drive Real Impact
            </h2>
          </div>

          <div className="space-y-8">
            {SERVICES.map((svc, idx) => {
              const Icon = svc.icon;
              const reverse = idx % 2 === 1;
              return (
                <Card key={svc.id} id={svc.id} className="overflow-hidden p-0">
                  <div className="grid items-stretch lg:grid-cols-12">
                    <div className={`relative min-h-[240px] lg:col-span-5 ${reverse ? 'lg:order-2' : ''}`}>
                      <img
                        src={svc.image}
                        alt={svc.imageAlt}
                        loading="lazy"
                        className="size-full object-cover"
                      />
                      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
                      <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-slate-950/80 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
                        <Icon aria-hidden="true" className="size-3.5 text-brand-300" />
                        {svc.badge}
                      </span>
                    </div>

                    <div className={`flex flex-col justify-between p-6 sm:p-8 lg:col-span-7 ${reverse ? 'lg:order-1' : ''}`}>
                      <div>
                        <div className="flex items-center gap-2.5">
                          <Badge tone="brand">{svc.badge}</Badge>
                        </div>
                        <h3 className="mt-3 text-2xl font-bold tracking-tight">{svc.title}</h3>
                        <p className="mt-3 leading-relaxed text-slate-600 dark:text-slate-300">{svc.summary}</p>

                        <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
                          {svc.highlights.map((item) => (
                            <li key={item} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                              <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-600 dark:text-brand-300" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-slate-900/10 pt-5 dark:border-white/10">
                        <p className="text-xs font-medium text-slate-500">Custom scope · Fast turnaround · Dedicated team</p>
                        <Button to={lp(`/contact?subject=${encodeURIComponent(svc.title)}`)} size="md">
                          Inquire Now
                          <ArrowRight aria-hidden="true" className="size-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>

        {/* Engagement Process */}
        <section aria-labelledby="how-we-work" className="rounded-2xl border border-slate-900/10 bg-slate-100 p-6 sm:p-10 dark:border-white/10 dark:bg-slate-900/60">
          <h2 id="how-we-work" className="text-2xl font-bold tracking-tight sm:text-3xl">How We Work Together</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {PROCESS.map((p) => (
              <div key={p.step} className="rounded-xl bg-white p-6 ring-1 ring-slate-900/10 dark:bg-slate-950/70 dark:ring-white/10">
                <span className="text-sm font-bold text-brand-700 dark:text-brand-300">{p.step}</span>
                <h3 className="mt-2 text-lg font-semibold">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{p.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="relative isolate overflow-hidden rounded-2xl bg-brand-900 px-6 py-14 text-center text-white sm:px-12 sm:py-18 dark:bg-slate-900 dark:ring-1 dark:ring-white/10">
          <img src="/images/ai-circuit-1920.webp" alt="" className="pointer-events-none absolute inset-0 -z-20 size-full object-cover opacity-30" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-brand-950/90 via-brand-900/75 to-slate-950/75" />
          <h2 className="mx-auto max-w-2xl text-2xl font-bold tracking-tight sm:text-3xl">
            Ready to Automate, Build, or Host an AI Workshop?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-brand-100">
            Whether you run a business, lead a school, teach a class, or organize student initiatives — let&apos;s build something impactful together.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button to={lp('/contact')} size="lg" variant="light">
              Go to Contact Page
              <ArrowRight aria-hidden="true" className="size-4" />
            </Button>
          </div>
        </section>
      </div>
    </>
  );
}

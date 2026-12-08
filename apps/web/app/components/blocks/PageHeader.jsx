import { cn } from '~/lib/cn';

const ACCENTS = {
  lime: { glow: 'bg-brand-300/25', orb: 'from-brand-300/70', dot: 'bg-brand-300' },
  cyan: { glow: 'bg-cyan-neon/20', orb: 'from-cyan-neon/70', dot: 'bg-cyan-neon' },
  violet: { glow: 'bg-violet-soft/25', orb: 'from-violet-soft/70', dot: 'bg-violet-soft' },
  coral: { glow: 'bg-coral/20', orb: 'from-coral/70', dot: 'bg-coral' },
};

/**
 * Editorial page banner on a dark spotlight surface: oversized title on the left, intro set against
 * it on the right, a floating orb and ambient light in the page's accent colour. Slides under the
 * floating site header.
 * @param {{ title: string, intro?: string, accent?: keyof typeof ACCENTS, children?: import('react').ReactNode }} props
 */
export function PageHeader({ title, intro, accent = 'lime', children }) {
  const a = ACCENTS[accent];
  return (
    <section className="grain relative isolate -mt-[4.25rem] overflow-hidden bg-slate-950 pt-[4.25rem] text-white">
      <div aria-hidden="true" className={cn('drift absolute -right-24 -top-32 -z-10 size-[34rem] rounded-full blur-3xl', a.glow)} />
      <div aria-hidden="true" className="drift absolute -bottom-40 -left-24 -z-10 size-[26rem] rounded-full bg-white/[0.04] blur-3xl [--drift-dur:24s]" />
      <div aria-hidden="true" className="bg-grid-dark absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_70%_20%,black,transparent_70%)]" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-14 -top-12 hidden size-56 lg:block">
        <div className="float absolute inset-0 [--float-dur:9s]">
          <div className={cn('absolute inset-0 rounded-full bg-gradient-to-br via-white/10 to-transparent opacity-80 blur-[1px]', a.orb)} />
          <div className="absolute inset-0 rounded-full shadow-[inset_-20px_-24px_50px_rgba(0,0,0,0.7),inset_10px_12px_30px_rgba(255,255,255,0.15)]" />
          <div className="spin-slow absolute -inset-6 rounded-full border border-dashed border-white/15" />
        </div>
      </div>
      <div className="relative mx-auto max-w-7xl px-4 pb-14 pt-16 sm:px-6 sm:pb-20 sm:pt-24">
        <div className="rise grid items-end gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-16">
          <h1 className="max-w-4xl text-[clamp(2.6rem,6.4vw,5.5rem)] font-medium leading-[0.98] tracking-[-0.045em] text-balance">
            <span aria-hidden="true" className={cn('mb-6 block h-1 w-12 rounded-full', a.dot)} />
            {title}
          </h1>
          {intro && <p className="max-w-md text-base leading-relaxed text-slate-400 lg:pb-3">{intro}</p>}
        </div>
        {children && <div className="rise-late">{children}</div>}
      </div>
    </section>
  );
}

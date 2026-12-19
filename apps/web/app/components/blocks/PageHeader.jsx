import { Photo } from './Photo.jsx';

/**
 * Page banner: a title block on a warm paper band with an optional subtle editorial photo backdrop,
 * title on the left and a short intro on the right. Optional children (filters, search) sit underneath.
 * @param {{ title: string, intro?: string, accent?: string, photo?: string, children?: import('react').ReactNode }} props
 */
export function PageHeader({ title, intro, photo, children }) {
  return (
    <section className="relative isolate overflow-hidden border-b border-slate-900/10 bg-slate-100 dark:border-white/10 dark:bg-slate-900/60">
      {photo && (
        <>
          <Photo name={photo} alt="" priority className="pointer-events-none absolute inset-0 -z-20 size-full object-cover opacity-[0.22] dark:opacity-[0.28]" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-slate-100/95 via-slate-100/82 to-slate-100/45 dark:from-slate-950/92 dark:via-slate-950/80 dark:to-slate-950/50" />
        </>
      )}
      <div className="mx-auto max-w-7xl px-4 pb-12 pt-14 sm:px-6 sm:pb-16 sm:pt-20">
        <div className="rise grid items-end gap-6 lg:grid-cols-[minmax(0,1fr)_26rem] lg:gap-16">
          <h1 className="max-w-3xl text-[clamp(2.2rem,5vw,4rem)] font-semibold text-balance">{title}</h1>
          {intro && <p className="max-w-md text-base leading-relaxed text-slate-600 lg:pb-2 dark:text-slate-400">{intro}</p>}
        </div>
        {children && <div className="rise-late">{children}</div>}
      </div>
    </section>
  );
}

/**
 * Page banner: a plain title block on a slightly darker paper band, title on the left and a short intro on
 * the right. Optional children (filters, search) sit underneath.
 * @param {{ title: string, intro?: string, accent?: string, children?: import('react').ReactNode }} props
 */
export function PageHeader({ title, intro, children }) {
  return (
    <section className="border-b border-slate-900/10 bg-slate-100 dark:border-white/10 dark:bg-slate-900/60">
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

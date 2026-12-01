/** @param {{ title: string, intro?: string, children?: import('react').ReactNode }} props */
export function PageHeader({ title, intro, children }) {
  return (
    <section className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
        {intro && <p className="mt-3 max-w-2xl text-slate-600 dark:text-slate-400">{intro}</p>}
        {children}
      </div>
    </section>
  );
}

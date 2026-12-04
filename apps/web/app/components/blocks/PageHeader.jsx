import { Photo } from './Photo.jsx';

/**
 * Page banner over a photo from /images (darkened for crisp display typography).
 * @param {{ title: string, intro?: string, photo?: string, children?: import('react').ReactNode }} props
 */
export function PageHeader({ title, intro, photo = 'team-study', children }) {
  return (
    <section className="relative isolate overflow-hidden bg-slate-950 text-white">
      <Photo name={photo} priority className="absolute inset-0 -z-20 size-full opacity-35" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-br from-slate-950 via-brand-950/90 to-slate-950/65" />
      <div aria-hidden="true" className="bg-grid-dark absolute inset-0 -z-10 [mask-image:linear-gradient(to_right,black,transparent_75%)]" />
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16">
        <h1 className="text-3xl font-extrabold tracking-[-0.02em] text-balance sm:text-5xl">{title}</h1>
        {intro && <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">{intro}</p>}
        {children}
      </div>
    </section>
  );
}

import { Photo } from './Photo.jsx';

/**
 * Page banner over a photo from /images (decorative, darkened for text contrast).
 * @param {{ title: string, intro?: string, photo?: string, children?: import('react').ReactNode }} props
 */
export function PageHeader({ title, intro, photo = 'team-study', children }) {
  return (
    <section className="relative isolate overflow-hidden bg-brand-900 text-white">
      <Photo name={photo} priority className="absolute inset-0 -z-20 size-full" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-brand-900 via-brand-900/90 to-brand-900/60" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgb(255_255_255/0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgb(255_255_255/0.05)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:linear-gradient(to_right,black,transparent_75%)]" />
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16">
        <h1 className="text-3xl font-extrabold tracking-tight text-balance sm:text-5xl">{title}</h1>
        {intro && <p className="mt-4 max-w-2xl text-lg text-brand-100">{intro}</p>}
        {children}
      </div>
    </section>
  );
}

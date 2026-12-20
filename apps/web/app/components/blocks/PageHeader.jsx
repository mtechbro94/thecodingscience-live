import { cn } from '~/lib/cn';
import { Photo } from './Photo.jsx';

/**
 * Page banner: an editorial header with a visible full-bleed photo backdrop and rich dark/brand scrim
 * when `photo` is provided, or a clean neutral band when omitted.
 * @param {{ title: string, intro?: string, accent?: string, photo?: string, children?: import('react').ReactNode }} props
 */
export function PageHeader({ title, intro, photo, children }) {
  const hasPhoto = Boolean(photo);
  return (
    <section
      className={cn(
        'relative isolate overflow-hidden border-b',
        hasPhoto
          ? 'border-white/10 bg-slate-950 text-white'
          : 'border-slate-900/10 bg-slate-100 text-slate-900 dark:border-white/10 dark:bg-slate-900/70 dark:text-slate-100',
      )}
    >
      {photo && (
        <>
          <Photo
            name={photo}
            alt=""
            priority
            className="pointer-events-none absolute inset-0 -z-20 size-full scale-[1.02] object-cover opacity-80"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-slate-950/90 via-slate-950/65 to-brand-950/35"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,rgba(226,154,36,0.22),transparent_55%)]"
          />
        </>
      )}
      <div className="mx-auto max-w-7xl px-4 pb-12 pt-14 sm:px-6 sm:pb-16 sm:pt-20">
        <div className="rise grid items-end gap-6 lg:grid-cols-[minmax(0,1fr)_26rem] lg:gap-16">
          <h1 className={cn('max-w-3xl text-3xl font-bold leading-[1.15] tracking-tight text-balance sm:text-4xl lg:text-[2.5rem]', hasPhoto && 'text-white drop-shadow-sm')}>
            {title}
          </h1>
          {intro && (
            <p className={cn('max-w-md text-base leading-relaxed lg:pb-2', hasPhoto ? 'text-slate-100/90' : 'text-slate-600 dark:text-slate-300')}>
              {intro}
            </p>
          )}
        </div>
        {children && <div className="rise-late">{children}</div>}
      </div>
    </section>
  );
}

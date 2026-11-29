import { cn } from '~/lib/cn';

const GRADIENTS = ['from-brand-500 to-violet-500', 'from-cyan-500 to-brand-600', 'from-emerald-500 to-teal-600', 'from-amber-500 to-rose-500'];

/**
 * Cover image with a branded gradient fallback (many legacy images are missing).
 * @param {{ src?: string | null, title: string, className?: string }} props
 */
export function Cover({ src, title, className }) {
  if (src) return <img src={src} alt="" loading="lazy" className={cn('aspect-video w-full object-cover', className)} />;
  const g = GRADIENTS[[...title].reduce((n, c) => n + c.charCodeAt(0), 0) % GRADIENTS.length];
  const initials = title.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  return (
    <div aria-hidden="true" className={cn('grid aspect-video w-full place-items-center bg-gradient-to-br text-3xl font-extrabold text-white/90', g, className)}>
      {initials}
    </div>
  );
}

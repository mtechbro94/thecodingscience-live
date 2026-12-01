import { Braces } from 'lucide-react';
import { cn } from '~/lib/cn';

/** Stock photos used for posts without a cover. */
export const POST_COVERS = ['code-laptop', 'team-study', 'workshop'];
const TONES = ['bg-brand-800', 'bg-brand-700', 'bg-slate-800'];
const hash = (/** @type {string} */ s) => [...s].reduce((n, c) => n + c.charCodeAt(0), 0);

/**
 * Cover image. Without one (many legacy images are missing) it falls back to a stock photo when
 * `fallback` names some (one is picked per title, so a grid doesn't repeat one photo), otherwise to a
 * branded panel (tone picked per title), so cards never look broken. The card shows the title itself.
 * @param {{ src?: string | null, title: string, className?: string, fallback?: string[] }} props
 */
export function Cover({ src, title, className, fallback }) {
  if (src || fallback?.length) {
    const pick = fallback?.[hash(title) % fallback.length];
    const img = src ?? `/images/${pick}-960.webp`;
    return <img src={img} alt="" loading="lazy" decoding="async" className={cn('aspect-video w-full object-cover', className)} />;
  }
  return (
    <div aria-hidden="true" className={cn('relative grid aspect-video w-full place-items-center overflow-hidden', TONES[hash(title) % TONES.length], className)}>
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgb(255_255_255/0.07)_1px,transparent_1px),linear-gradient(to_bottom,rgb(255_255_255/0.07)_1px,transparent_1px)] bg-[size:28px_28px]" />
      <div className="absolute -right-10 -top-10 size-40 rounded-full bg-white/10 blur-2xl" />
      <Braces className="relative size-12 text-white/80" strokeWidth={1.5} />
    </div>
  );
}

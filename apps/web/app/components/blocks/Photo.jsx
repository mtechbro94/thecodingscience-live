import { cn } from '~/lib/cn';

/**
 * Stock or brand photo from /images, served at 960 or 1920px wide depending on the screen.
 * Decorative by default (alt=""); pass alt when the photo carries meaning.
 * @param {{ name: string, alt?: string, className?: string, sizes?: string, priority?: boolean }} props
 */
export function Photo({ name, alt = '', className, sizes = '100vw', priority = false }) {
  const isCustomJpg = name === 'hero-academy';
  return (
    <img
      src={isCustomJpg ? `/images/${name}.jpg` : `/images/${name}-960.webp`}
      srcSet={isCustomJpg ? undefined : `/images/${name}-960.webp 960w, /images/${name}-1920.webp 1920w`}
      sizes={isCustomJpg ? undefined : sizes}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
      className={cn('object-cover', className)}
    />
  );
}

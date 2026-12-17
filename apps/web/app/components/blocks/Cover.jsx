import { cn } from '~/lib/cn';

const hash = (/** @type {string} */ s) => [...s].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);

/** Muted tonal pairs (background, ink) for courses without a photo. */
const TONES = /** @type {const} */ ([
  { bg: '#1d5139', fg: '#d9eadf' }, // pine
  { bg: '#f0d9a8', fg: '#5b3a0a' }, // saffron
  { bg: '#e7c4b6', fg: '#6b2d19' }, // clay
  { bg: '#cbd6e4', fg: '#22364f' }, // slate blue
  { bg: '#d8d0e6', fg: '#3b2f5c' }, // heather
]);

/** Tone index per course level. */
const LEVEL_TONE = { beginner: 1, intermediate: 3, advanced: 0 };

/** A stable tone for a title, so the same course keeps its colour everywhere. @param {string} title */
export const accentFor = (title) => TONES[hash(title) % TONES.length].bg;

/** Letters shown on a cover: course codes like "AA-303" stay whole, otherwise the first two initials. @param {string} title */
const mark = (title) => {
  const code = title.match(/^[A-Z]{1,3}-?\d{2,3}/);
  return code ? code[0] : title.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
};

/**
 * Cover image. Without one it renders a flat tonal cover (colour and arc motif picked per title), so cards
 * never look broken or repeat the same stock photo. The card shows the title itself.
 * Pass `level` to colour by course level (sage = beginner, blue = intermediate, pine = advanced) instead of by title.
 * @param {{ src?: string | null, title: string, level?: string, className?: string }} props
 */
export function Cover({ src, title, level, className }) {
  if (src) return <img src={src} alt="" loading="lazy" decoding="async" className={cn('aspect-video w-full object-cover', className)} />;
  const h = hash(title);
  const { bg, fg } = TONES[level && level in LEVEL_TONE ? LEVEL_TONE[/** @type {keyof typeof LEVEL_TONE} */ (level)] : h % TONES.length];
  const flip = (h >> 4) % 2 === 1;
  return (
    <div aria-hidden="true" className={cn('relative aspect-video w-full overflow-hidden', className)} style={{ background: bg, color: fg }}>
      <svg viewBox="0 0 320 180" className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor" strokeOpacity="0.22" transform={flip ? 'scale(-1 1)' : undefined}>
        {[40, 72, 104, 136].map((r) => <circle key={r} cx="300" cy="170" r={r} />)}
      </svg>
      <span className="font-display absolute bottom-3 left-4 text-4xl font-semibold tracking-tight opacity-90">{mark(title)}</span>
    </div>
  );
}

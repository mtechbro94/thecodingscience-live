import { cn } from '~/lib/cn';

const hash = (/** @type {string} */ s) => [...s].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);

/** Accent colours used for generated artwork and floating cards. */
export const ACCENTS = /** @type {const} */ (['#b7ff65', '#21e6d0', '#a78bfa', '#ff8c82']);

/** A stable accent for a title, so the same course keeps its colour everywhere. @param {string} title */
export const accentFor = (title) => ACCENTS[hash(title) % ACCENTS.length];

/** @param {{ shape: number, color: string }} props */
function Artwork({ shape, color }) {
  if (shape === 0) {
    // Metallic sphere with an orbit.
    return (
      <svg viewBox="0 0 320 180" className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="cv-s" cx="35%" cy="30%" r="75%">
            <stop offset="0" stopColor="#fff" stopOpacity="0.9" /><stop offset="0.18" stopColor="#8b8d96" /><stop offset="0.6" stopColor="#1b1c20" /><stop offset="1" stopColor="#050505" />
          </radialGradient>
        </defs>
        <circle cx="212" cy="98" r="56" fill="url(#cv-s)" />
        <circle cx="212" cy="98" r="56" fill={color} opacity="0.12" />
        <ellipse cx="212" cy="98" rx="98" ry="22" fill="none" stroke={color} strokeOpacity="0.55" transform="rotate(-14 212 98)" />
        <circle cx="122" cy="118" r="3.5" fill={color} />
      </svg>
    );
  }
  if (shape === 1) {
    // Concentric energy rings.
    return (
      <svg viewBox="0 0 320 180" className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice">
        {[18, 36, 54, 72, 90, 108].map((r, i) => (
          <circle key={r} cx="230" cy="90" r={r} fill="none" stroke={color} strokeOpacity={0.7 - i * 0.1} strokeDasharray={i % 2 ? '2 6' : undefined} />
        ))}
        <circle cx="230" cy="90" r="7" fill={color} />
      </svg>
    );
  }
  if (shape === 2) {
    // Neural lattice.
    const nodes = [[150, 40], [200, 90], [250, 36], [292, 110], [180, 150], [236, 140], [128, 104]];
    const edges = [[0, 1], [1, 2], [1, 3], [1, 4], [4, 5], [5, 3], [2, 3], [0, 6], [6, 4], [6, 1]];
    return (
      <svg viewBox="0 0 320 180" className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice">
        {edges.map(([a, b]) => <line key={`${a}-${b}`} x1={nodes[a][0]} y1={nodes[a][1]} x2={nodes[b][0]} y2={nodes[b][1]} stroke="#fff" strokeOpacity="0.18" />)}
        {nodes.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i === 1 ? 6 : 3} fill={i === 1 ? color : '#fff'} fillOpacity={i === 1 ? 1 : 0.6} />)}
      </svg>
    );
  }
  // Floating prism.
  return (
    <svg viewBox="0 0 320 180" className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice">
      <polygon points="224,30 286,78 254,152 176,138 162,66" fill="#fff" fillOpacity="0.05" stroke="#fff" strokeOpacity="0.25" />
      <polygon points="224,30 254,152 162,66" fill={color} fillOpacity="0.22" />
      <polyline points="224,30 254,152 176,138" fill="none" stroke={color} strokeOpacity="0.8" />
    </svg>
  );
}

/**
 * Cover image. Without one it renders generated artwork (shape and accent picked per title), so cards
 * never look broken or repeat the same stock photo. The card shows the title itself.
 * @param {{ src?: string | null, title: string, className?: string }} props
 */
export function Cover({ src, title, className }) {
  if (src) return <img src={src} alt="" loading="lazy" decoding="async" className={cn('aspect-video w-full object-cover', className)} />;
  const h = hash(title);
  const color = ACCENTS[h % ACCENTS.length];
  return (
    <div aria-hidden="true" className={cn('relative aspect-video w-full overflow-hidden bg-[#0c0c0e]', className)}>
      <div className="absolute -left-10 -top-16 size-56 rounded-full opacity-30 blur-3xl" style={{ background: color }} />
      <div className="bg-grid-dark absolute inset-0 opacity-70 [mask-image:linear-gradient(to_left,black,transparent)]" />
      <Artwork shape={(h >> 3) % 4} color={color} />
    </div>
  );
}

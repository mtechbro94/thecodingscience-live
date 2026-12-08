import { cn } from '~/lib/cn';

/** Points on a circle for the neural lattice behind the core. */
const RING = Array.from({ length: 14 }, (_, i) => {
  const a = (i / 14) * Math.PI * 2;
  const r = i % 2 ? 46 : 40;
  return [50 + Math.cos(a) * r, 50 + Math.sin(a) * r];
});

/**
 * Abstract AI core: a metallic sphere wrapped in orbiting energy rings over a slowly turning neural
 * lattice, built in CSS 3D (no WebGL). It tilts toward the pointer when an ancestor sets --px / --py
 * (see usePointerParallax). Purely decorative.
 * @param {{ className?: string }} props
 */
export function AiCore({ className }) {
  return (
    <div aria-hidden="true" className={cn('ai-core pointer-events-none select-none', className)}>
      <div className="ai-core__halo" />
      <svg viewBox="0 0 100 100" className="ai-core__lattice">
        {RING.map(([x, y], i) => {
          const [nx, ny] = RING[(i + 3) % RING.length];
          return <line key={`l${i}`} x1={x} y1={y} x2={nx} y2={ny} stroke="white" strokeOpacity="0.08" strokeWidth="0.2" />;
        })}
        {RING.map(([x, y], i) => (
          <circle key={`c${i}`} cx={x} cy={y} r={i % 4 === 0 ? 0.9 : 0.45} fill={i % 4 === 0 ? '#b7ff65' : 'white'} fillOpacity={i % 4 === 0 ? 0.9 : 0.35} />
        ))}
      </svg>
      <div className="ai-core__stage">
        <div className="ai-core__ring ai-core__ring--c" />
        <div className="ai-core__ring ai-core__ring--a" />
        <div className="ai-core__ring ai-core__ring--b" />
        <div className="ai-core__sphere" />
        <div className="ai-core__pulse" />
      </div>
    </div>
  );
}

/** Deterministic drifting particles for dark spotlight sections. */
const PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  left: `${(i * 37 + 11) % 100}%`,
  top: `${(i * 53 + 7) % 100}%`,
  size: i % 5 === 0 ? 3 : 2,
  color: ['#b7ff65', '#21e6d0', '#a78bfa', '#ffffff'][i % 4],
  dur: `${4 + (i % 5)}s`,
  delay: `${(i % 7) * 0.6}s`,
}));

/** @param {{ className?: string }} props */
export function Particles({ className }) {
  return (
    <div aria-hidden="true" className={cn('pointer-events-none absolute inset-0', className)}>
      {PARTICLES.map((p, i) => (
        <span
          key={i}
          className="twinkle absolute rounded-full"
          style={/** @type {any} */ ({ left: p.left, top: p.top, width: p.size, height: p.size, background: p.color, boxShadow: `0 0 8px ${p.color}`, '--tw-dur': p.dur, '--tw-delay': p.delay, opacity: 0.4 })}
        />
      ))}
    </div>
  );
}

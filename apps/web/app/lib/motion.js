import { useEffect, useRef, useState } from 'react';

/** @param {string} q */
const media = (q) => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(q).matches;
const reducedMotion = () => media('(prefers-reduced-motion: reduce)');

/**
 * Scroll reveal for every `.reveal` / `.stagger` element on the page, including ones rendered later
 * (client-loaded data). Adds `.is-in` once an element enters the viewport. Mounted once in the root.
 */
export function useRevealOnScroll() {
  useEffect(() => {
    /** @type {any} */ (window).__rv = true;
    const show = (/** @type {Element} */ el) => el.classList.add('is-in');
    if (!('IntersectionObserver' in window) || reducedMotion()) {
      document.documentElement.classList.remove('js-reveal');
      return;
    }
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { show(e.target); io.unobserve(e.target); }
    }, { rootMargin: '0px 0px 160px 0px', threshold: 0.01 });
    const scan = (/** @type {ParentNode} */ root) => root.querySelectorAll('.reveal:not(.is-in), .stagger:not(.is-in)').forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight + 160) show(el);
      else io.observe(el);
    });
    scan(document);
    const mo = new MutationObserver((records) => {
      for (const r of records) r.addedNodes.forEach((n) => { if (n instanceof Element) { if (n.matches('.reveal, .stagger')) io.observe(n); scan(n); } });
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, []);
}

/**
 * Counts up to `target` the first time the element scrolls into view. Renders the final value on the
 * server and without motion, so the number is always readable.
 * @param {number} target
 * @param {number} [duration]
 */
export function useCountUp(target, duration = 1600) {
  const ref = useRef(/** @type {HTMLElement | null} */ (null));
  const [value, setValue] = useState(target);
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion() || !('IntersectionObserver' in window)) return;
    let raf = 0;
    const animate = () => {
      const start = performance.now();
      const tick = (/** @type {number} */ now) => {
        const p = Math.min(1, (now - start) / duration);
        setValue(Math.round(target * (1 - Math.pow(1 - p, 4))));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      animate();
    }, { threshold: 0.1 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [target, duration]);
  return { ref, value };
}

/**
 * Pointer parallax: writes --px / --py (-1…1) on the element as the pointer moves over it, for CSS
 * transforms to read. No-op on touch devices and under reduced motion.
 */
export function usePointerParallax() {
  const ref = useRef(/** @type {HTMLElement | null} */ (null));
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion() || !media('(hover: hover)')) return;
    let raf = 0;
    const move = (/** @type {PointerEvent} */ e) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--px', (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
        el.style.setProperty('--py', (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
      });
    };
    const leave = () => { el.style.setProperty('--px', '0'); el.style.setProperty('--py', '0'); };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => { cancelAnimationFrame(raf); el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); };
  }, []);
  return ref;
}

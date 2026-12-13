// A card that tilts toward the pointer in 3D with a holographic sheen sliding under it, inside a
// rotating neon edge. Touch screens have no hover, so there the card in the middle of the screen
// "powers up" instead: the edge brightens, the sheen sweeps across once and the card lifts.
// Reduced motion keeps the static edge and nothing else.
import { useEffect, useRef, type ReactNode } from 'react';
import { useCoarsePointer, useReducedMotion } from './env';

export default function HoloCard({
  children,
  className = '',
  max = 8,
}: {
  children: ReactNode;
  className?: string;
  max?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const raf = useRef(0);
  const reduced = useReducedMotion();
  const coarse = useCoarsePointer();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced || !coarse) return;
    const io = new IntersectionObserver(([e]) => (el.dataset.active = String(e.isIntersecting)), {
      rootMargin: '-38% 0px -38% 0px',
    });
    io.observe(el);
    return () => io.disconnect();
  }, [reduced, coarse]);

  const onMove = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || reduced || e.pointerType !== 'mouse') return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      el.style.setProperty('--rx', `${(0.5 - y) * max * 2}deg`);
      el.style.setProperty('--ry', `${(x - 0.5) * max * 2}deg`);
      el.style.setProperty('--mx', `${x * 100}%`);
      el.style.setProperty('--my', `${y * 100}%`);
      el.dataset.hover = 'true';
    });
  };
  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    cancelAnimationFrame(raf.current);
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
    el.dataset.hover = 'false';
  };

  return (
    <div className="holo-wrap">
      <div ref={ref} className={`holo-card ${className}`} onPointerMove={onMove} onPointerLeave={onLeave}>
        {children}
        <span aria-hidden="true" className="holo-card__sheen" />
      </div>
    </div>
  );
}

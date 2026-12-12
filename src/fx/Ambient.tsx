// Page-level light: a neon beam across the top that fills as you scroll, and on desktop a soft
// light that follows the pointer. Both are decoration, hidden from assistive tech.
import { useEffect, useRef } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { useCoarsePointer, useReducedMotion } from './env';

export function ScrollBeam() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 26, mass: 0.3 });
  return <motion.div aria-hidden="true" className="fx-beam" style={{ scaleX }} />;
}

export function CursorLight() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const coarse = useCoarsePointer();
  useEffect(() => {
    if (reduced || coarse) return;
    let x = innerWidth / 2;
    let y = innerHeight / 2;
    let tx = x;
    let ty = y;
    let raf = 0;
    const move = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
    };
    const tick = () => {
      x += (tx - x) * 0.14;
      y += (ty - y) * 0.14;
      if (ref.current) ref.current.style.transform = `translate3d(${x - 300}px, ${y - 300}px, 0)`;
      raf = requestAnimationFrame(tick);
    };
    addEventListener('pointermove', move, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      removeEventListener('pointermove', move);
      cancelAnimationFrame(raf);
    };
  }, [reduced, coarse]);
  if (reduced || coarse) return null;
  return <div ref={ref} aria-hidden="true" className="fx-cursor" />;
}

// Text that decodes from glyph noise, left to right, the first time it scrolls into view.
// Screen readers get the real text from the start; reduced motion shows it immediately.
import { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import { useReducedMotion } from './env';

const GLYPHS = '!<>-_\\/[]{}=+*^?#01ABCDEF';

export default function Scramble({ text, speed = 24 }: { text: string; speed?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduced = useReducedMotion();
  const [out, setOut] = useState(text);
  useEffect(() => {
    if (reduced || !inView) return;
    let frame = 0;
    const total = text.length + 10;
    const id = setInterval(() => {
      frame++;
      setOut(
        text
          .split('')
          .map((ch, i) =>
            ch === ' ' ? ' ' : i < frame - 10 ? ch : i < frame ? GLYPHS[(Math.random() * GLYPHS.length) | 0] : ' ',
          )
          .join(''),
      );
      if (frame >= total) {
        clearInterval(id);
        setOut(text);
      }
    }, speed);
    return () => clearInterval(id);
  }, [inView, text, reduced, speed]);
  return (
    <span ref={ref} aria-label={text}>
      <span aria-hidden="true">{out}</span>
    </span>
  );
}

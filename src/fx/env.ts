// Small environment hooks shared by the effects layer. Every effect asks these instead of
// reading matchMedia itself, so "reduced motion", "phone" and "light theme" mean the same
// thing everywhere.
import { useEffect, useState } from 'react';

function useMedia(query: string) {
  const [on, setOn] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
  useEffect(() => {
    const m = window.matchMedia(query);
    const on = () => setOn(m.matches);
    on();
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, [query]);
  return on;
}

export const useReducedMotion = () => useMedia('(prefers-reduced-motion: reduce)');
/** Touch-first screens: no hover, so effects that follow the pointer switch to scroll-driven ones. */
export const useCoarsePointer = () => useMedia('(pointer: coarse)');
export const usePhone = () => useMedia('(max-width: 640px)');

/** Tracks <html data-theme>, which ThemeToggle flips. */
export function useLightTheme() {
  const read = () => document.documentElement.getAttribute('data-theme') === 'light';
  const [light, setLight] = useState(read);
  useEffect(() => {
    const mo = new MutationObserver(() => setLight(read()));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => mo.disconnect();
  }, []);
  return light;
}

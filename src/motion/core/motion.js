/**
 * Shared helpers for the motion engines.
 *
 * Browser-only: the engines are imported dynamically from an effect (see useMotion.ts), so nothing
 * here runs during prerender.
 */

export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

export const isMobile = () => matchMedia('(max-width: 767px)').matches;

/** The site's display face (self-hosted via @fontsource-variable/manrope). */
export const FONT = "'Manrope Variable', 'Plus Jakarta Sans', 'IBM Plex Sans Arabic', system-ui, sans-serif";

/* ---- Theme colours ------------------------------------------------------
 * The site's tokens are `R G B` triplets (--c-fg, --c-accent) that swap with
 * `data-theme` on <html>. Engines read them through theme() at draw time; the
 * value is cached and refreshed when the theme changes.
 * ------------------------------------------------------------------------ */
let cached = null;
const listeners = new Set();

function readTheme() {
  const style = getComputedStyle(document.documentElement);
  const triplet = (name, fallback) => (style.getPropertyValue(name).trim() || fallback).split(/[\s,]+/).map(Number);
  return { fg: triplet('--c-fg', '238 240 234'), accent: triplet('--c-accent', '217 163 64') };
}

export function theme() {
  if (!cached) {
    cached = readTheme();
    new MutationObserver(() => {
      cached = readTheme();
      listeners.forEach((fn) => fn(cached));
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  }
  return cached;
}

/** Runs fn whenever the light/dark theme changes. Returns an unsubscribe fn. */
export function onThemeChange(fn) {
  theme();
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** [r, g, b] -> 'r,g,b' for rgba() strings. */
export const rgbList = (colour) => colour.join(',');

/** Calls onChange(true|false) as the element enters or leaves the viewport. Returns a disconnect fn. */
export function whenVisible(element, onChange, threshold = 0) {
  const io = new IntersectionObserver(([entry]) => onChange(entry.isIntersecting), { threshold });
  io.observe(element);
  return () => io.disconnect();
}

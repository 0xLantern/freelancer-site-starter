/**
 * Lenis smooth scroll on the GSAP ticker. Lenis moves the native scroll position, so
 * ScrollTrigger only needs an update on every Lenis scroll, and Lenis needs a resize
 * whenever ScrollTrigger refreshes (pins change the page height).
 */
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reduced } from './motion.js';

const LERP = 0.09;

export function initSmoothScroll() {
  if (reduced) return null;

  const lenis = new Lenis({ lerp: LERP, anchors: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  ScrollTrigger.addEventListener('refresh', () => lenis.resize());

  // Lenis ignores `body { overflow: hidden }`; stop it while the mobile menu locks the page.
  const syncLock = () => (document.body.style.overflow === 'hidden' ? lenis.stop() : lenis.start());
  new MutationObserver(syncLock).observe(document.body, { attributes: true, attributeFilter: ['style'] });

  return lenis;
}

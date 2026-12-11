/**
 * Ink wipe: the dark kit section floods with the method rail's first colour as the rail scrolls in.
 *
 * A 100vh layer sits at the bottom of the section before the rail. Inside it, a fill scales up from
 * the bottom (scaleY 0 -> 1), scrubbed by the rail's top travelling from the viewport bottom to the
 * top. The fill's parent is oversized and filtered by the SVG `#ink-edge` displacement filter, so its
 * rising top edge reads as torn ink rather than a straight line. The fill takes the first panel's
 * data-bg, so when it finishes the rail continues in the same colour.
 *
 * Markup: [data-ink] > .ink__edge > [data-ink-fill], plus svg filter#ink-edge anywhere in the page.
 * Create it after the method rail, so the pin already exists when this trigger is measured.
 * Reduced motion: the layer is hidden.
 */
import { gsap } from 'gsap';
import { reduced } from '../core/motion.js';

export function initInkWipe(layer, trigger) {
  if (!layer || !trigger) return null;
  const fill = layer.querySelector('[data-ink-fill]');
  if (!fill || reduced) {
    layer.hidden = true;
    return null;
  }

  const colour = trigger.querySelector('[data-bg]')?.dataset.bg;
  if (colour) fill.style.background = colour;

  return gsap.fromTo(
    fill,
    { scaleY: 0 },
    {
      scaleY: 1,
      ease: 'none',
      scrollTrigger: { trigger, start: 'top bottom', end: 'top top', scrub: true },
    },
  );
}

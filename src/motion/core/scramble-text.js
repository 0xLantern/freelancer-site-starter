/**
 * ScrambleText: decode text into an element letter by letter through random glyphs.
 *
 * Each character gets a settle time spread left to right (with a little jitter). Before it settles
 * it flickers through random glyphs; spaces stay spaces so the line keeps its shape.
 * Screen readers read the final text from a hidden copy (see a11y.js). Reduced motion sets the
 * text straight away.
 *
 *   const label = createScrambleText(element);
 *   label.play('New text');           // decode to new text
 *   scrambleOnScroll(root)            // every [data-scramble] decodes once when it scrolls in
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { srText } from './a11y.js';
import { reduced } from './motion.js';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=<>/';
const DURATION_S = 0.9;
const JITTER = 0.25; // share of the run a character's settle time may shift
const FLICKER_S = 0.05; // how often an unsettled glyph changes

const randomGlyph = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)];

/**
 * @param {HTMLElement} element
 * @param {{ duration?: number, accessible?: boolean }} options
 *   accessible: false when the element already has an accessible name (e.g. a button with aria-label)
 */
export function createScrambleText(element, { duration = DURATION_S, accessible = true } = {}) {
  const parts = accessible ? srText(element) : { visual: element, spoken: null };
  let tween = null;

  function play(text = parts.spoken?.textContent ?? element.textContent) {
    if (parts.spoken) parts.spoken.textContent = text;
    tween?.kill();
    if (reduced) {
      parts.visual.textContent = text;
      return null;
    }

    const chars = [...text];
    const settleAt = chars.map((_, i) => Math.min(1, (i / Math.max(1, chars.length - 1)) * (1 - JITTER) + Math.random() * JITTER));
    const shown = chars.map((c) => (c === ' ' ? ' ' : randomGlyph()));
    let lastFlicker = 0;
    const state = { p: 0 };

    tween = gsap.to(state, {
      p: 1,
      duration,
      ease: 'none',
      onUpdate() {
        const flicker = tween.time() - lastFlicker >= FLICKER_S;
        if (flicker) lastFlicker = tween.time();
        for (let i = 0; i < chars.length; i++) {
          if (state.p >= settleAt[i] || chars[i] === ' ') shown[i] = chars[i];
          else if (flicker) shown[i] = randomGlyph();
        }
        parts.visual.textContent = shown.join('');
      },
      onComplete() {
        parts.visual.textContent = text;
      },
    });
    return tween;
  }

  return { play, visual: parts.visual };
}

/** Every [data-scramble] inside root decodes its own text once when it scrolls into view. */
export function scrambleOnScroll(root = document) {
  for (const element of root.querySelectorAll('[data-scramble]')) {
    const scramble = createScrambleText(element);
    if (reduced) continue;
    // Hold the line empty-but-sized until it plays, so it does not flash the final text first.
    const final = scramble.visual.textContent;
    scramble.visual.textContent = final.replace(/\S/g, ' ');
    ScrollTrigger.create({ trigger: element, start: 'top 92%', once: true, onEnter: () => scramble.play(final) });
  }
}

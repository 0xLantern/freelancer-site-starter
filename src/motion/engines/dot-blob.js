/**
 * DotBlob: the breathing full stop after display headings.
 *
 * A circle (r 32 in a 100x100 viewBox) drawn as four cubic segments, one radius per compass point.
 * Every few seconds while on screen it morphs into a random four-radius blob and swells, then
 * settles back with an elastic ease. The path `d` is written here, so the markup carries no numbers.
 *
 * Markup: <svg class="dot-blob" data-dot-blob viewBox="0 0 100 100" aria-hidden="true"><path/></svg>
 * Reduced motion: a still circle.
 */
import { gsap } from 'gsap';
import { reduced, whenVisible } from '../core/motion.js';

const R = 32;
const KAPPA = 0.5523; // cubic handle length for a quarter circle
const BLOB_R = [24, 40];
const SWELL = 1.18;
const WAIT_S = [2.5, 4.5];
const MORPH_S = 0.6;
const SETTLE_S = 1;

/** Four radii (east, south, west, north) -> closed path around (50, 50). */
export function blobPath([e, s, w, n]) {
  const c = 50;
  const f = (v) => v.toFixed(2);
  return [
    `M${f(c + e)},${c}`,
    `C${f(c + e)},${f(c + KAPPA * e)} ${f(c + KAPPA * s)},${f(c + s)} ${c},${f(c + s)}`,
    `C${f(c - KAPPA * s)},${f(c + s)} ${f(c - w)},${f(c + KAPPA * w)} ${f(c - w)},${c}`,
    `C${f(c - w)},${f(c - KAPPA * w)} ${f(c - KAPPA * n)},${f(c - n)} ${c},${f(c - n)}`,
    `C${f(c + KAPPA * n)},${f(c - n)} ${f(c + e)},${f(c - KAPPA * e)} ${f(c + e)},${c}Z`,
  ].join(' ');
}

function initBlob(svg) {
  const path = svg.querySelector('path') ?? svg.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'path'));
  const shape = { e: R, s: R, w: R, n: R, scale: 1 };
  const write = () => {
    path.setAttribute('d', blobPath([shape.e, shape.s, shape.w, shape.n]));
    path.setAttribute('transform', `translate(50 50) scale(${shape.scale.toFixed(3)}) translate(-50 -50)`);
  };
  write();
  if (reduced) return null;

  let timeline = null;
  let wait = null;

  function breathe() {
    const random = () => gsap.utils.random(...BLOB_R);
    timeline = gsap
      .timeline({ onUpdate: write, onComplete: schedule })
      .to(shape, { e: random(), s: random(), w: random(), n: random(), scale: SWELL, duration: MORPH_S, ease: 'power2.inOut' })
      .to(shape, { e: R, s: R, w: R, n: R, scale: 1, duration: SETTLE_S, ease: 'elastic.out(1, 0.45)' });
  }
  function schedule() {
    wait = gsap.delayedCall(gsap.utils.random(...WAIT_S), breathe);
  }
  function pause() {
    wait?.kill();
    // Finish on the round dot, never mid-blob, without letting onComplete schedule another run.
    timeline?.eventCallback('onComplete', null).progress(1).kill();
    wait = null;
    timeline = null;
  }

  return whenVisible(svg, (visible) => (visible ? !wait && !timeline && schedule() : pause()));
}

export function initDotBlobs(root = document) {
  return [...root.querySelectorAll('[data-dot-blob]')].map(initBlob);
}

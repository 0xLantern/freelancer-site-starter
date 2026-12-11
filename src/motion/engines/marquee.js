/**
 * Curved marquee: text on an SVG <textPath> scrolling left forever.
 *
 * A hidden <text> holds one copy and is measured for the loop length; the textPath shows four
 * copies and its startOffset wraps within one copy's length. Drag moves it directly; release
 * flings with the pointer's velocity and eases back to the normal speed. Paused offscreen.
 */
import { gsap } from 'gsap';
import { reduced, whenVisible } from '../core/motion.js';

const LOOP_S = 22; // seconds for one copy to pass
const COPIES = 4;
const MAX_FLING = 10; // multiples of normal speed
const SETTLE_RATE = 2; // per second, back towards normal speed

export function initMarquee(root) {
  if (!root) return null;
  const svg = root.querySelector('svg');
  const measure = root.querySelector('[data-measure]');
  const textPath = root.querySelector('textPath');
  if (!svg || !measure || !textPath) return null;

  textPath.textContent = measure.textContent.repeat(COPIES);
  const length = measure.getComputedTextLength();
  if (reduced || !length) return null;

  const speed = length / LOOP_S; // svg units per second
  let offset = 0;
  let multiplier = 1;
  let drag = null;

  const wrap = (value) => (((value % length) - length) % length); // keep in (-length, 0]

  function tick(_time, deltaMs) {
    const dt = Math.min(deltaMs / 1000, 0.05);
    if (!drag) {
      offset -= speed * multiplier * dt;
      multiplier += (1 - multiplier) * Math.min(1, SETTLE_RATE * dt);
    }
    offset = wrap(offset);
    textPath.setAttribute('startOffset', offset.toFixed(2));
  }

  root.addEventListener('pointerdown', (event) => {
    drag = { x: event.clientX, t: performance.now(), velocity: 0 };
    root.setPointerCapture(event.pointerId);
  });
  root.addEventListener('pointermove', (event) => {
    if (!drag) return;
    const now = performance.now();
    const unitsPerPx = 1 / (svg.getScreenCTM()?.a || 1);
    const moved = (event.clientX - drag.x) * unitsPerPx;
    offset = wrap(offset + moved);
    drag.velocity = moved / Math.max((now - drag.t) / 1000, 1 / 240);
    drag.x = event.clientX;
    drag.t = now;
  });
  const release = () => {
    if (!drag) return;
    // Dragging right (positive velocity) should keep it moving right: a negative multiplier.
    multiplier = gsap.utils.clamp(-MAX_FLING, MAX_FLING, -drag.velocity / speed || 1);
    drag = null;
  };
  root.addEventListener('pointerup', release);
  root.addEventListener('pointercancel', release);

  const stopWatching = whenVisible(root, (visible) => (visible ? gsap.ticker.add(tick) : gsap.ticker.remove(tick)));
  return {
    destroy() {
      stopWatching();
      gsap.ticker.remove(tick);
    },
  };
}

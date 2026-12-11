/**
 * Reviews carousel: an endless leftward strip of review cards in the hero.
 *
 *  - The list is cloned once (the clone is aria-hidden and inert), so one loop = half the strip.
 *    One loop every LOOP_S seconds on the GSAP ticker, only while the strip is on screen.
 *  - Paused while a mouse hovers it. A drag starts after DRAG_THRESHOLD_PX and writes x directly;
 *    the click that ends a drag is swallowed so it cannot toggle a card.
 *  - Each card's layers ([data-review-layer] with data-depth) follow the mouse a little and
 *    settle back with an elastic ease.
 *  - Quotes over CLAMP_CHARS clamp to three lines (CSS) and get a Read more toggle that
 *    animates the height.
 * Reduced motion: no auto-scroll or parallax; the strip scrolls natively.
 */
import { gsap } from 'gsap';
import { reduced, whenVisible } from '../core/motion.js';
import { createScrambleText } from '../core/scramble-text.js';

const labels = new WeakMap(); // toggle button -> its scrambler

const LOOP_S = 50;
const DRAG_THRESHOLD_PX = 5;
const CLAMP_CHARS = 110;
const EXPAND_S = 0.6;
const EXPAND_EASE = 'expo.inOut';

function setUpClamps(track) {
  for (const card of track.querySelectorAll('[data-review]')) {
    const text = card.querySelector('[data-review-text]');
    const toggle = card.querySelector('[data-review-toggle]');
    if (!text || !toggle) continue;
    if (text.textContent.trim().length > CLAMP_CHARS) {
      text.classList.add('is-clamped');
      toggle.hidden = false;
    }
  }
}

function toggleCard(toggle) {
  const card = toggle.closest('[data-review]');
  const text = card.querySelector('[data-review-text]');
  const expanded = toggle.getAttribute('aria-expanded') === 'true';
  const from = text.offsetHeight;
  text.classList.toggle('is-clamped', expanded);
  const to = text.offsetHeight;
  const label = expanded ? 'Read more' : 'Show less';
  toggle.setAttribute('aria-expanded', String(!expanded));
  toggle.setAttribute('aria-label', label); // the visible label scrambles, so name the button directly
  if (!labels.has(toggle)) labels.set(toggle, createScrambleText(toggle, { duration: 0.6, accessible: false }));
  labels.get(toggle).play(label);
  if (reduced) return;
  gsap.fromTo(text, { height: from }, {
    height: to,
    duration: EXPAND_S,
    ease: EXPAND_EASE,
    overwrite: true,
    onComplete: () => gsap.set(text, { clearProps: 'height' }),
  });
}

export function initReviewsCarousel(root) {
  if (!root) return null;
  const track = root.querySelector('[data-reviews-track]');
  if (!track || !track.children.length) return null;

  setUpClamps(track);
  track.addEventListener('click', (event) => {
    const toggle = event.target.closest('[data-review-toggle]');
    if (toggle) toggleCard(toggle);
  });

  if (reduced) {
    root.classList.add('reviews--static');
    return null;
  }

  for (const card of [...track.children]) {
    const copy = card.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    copy.inert = true;
    track.append(copy);
  }

  let loop = 0;
  let x = 0;
  let hovering = false;
  let drag = null;
  const measure = () => {
    loop = track.scrollWidth / 2;
  };
  const wrap = (value) => (loop ? ((value % loop) - loop) % loop : 0); // keep in (-loop, 0]

  function tick(_time, deltaMs) {
    if (!hovering && !drag) x -= (loop / LOOP_S) * Math.min(deltaMs / 1000, 0.05);
    x = wrap(x);
    gsap.set(track, { x });
  }

  // Hover pause: mouse only, so a tap on touch does not freeze the strip.
  root.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse') hovering = true;
  });
  root.addEventListener('pointerleave', () => {
    hovering = false;
  });

  // Drag.
  track.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || event.target.closest('[data-review-toggle]')) return;
    drag = { startX: event.clientX, base: x, moved: false, id: event.pointerId };
  });
  track.addEventListener('pointermove', (event) => {
    if (!drag) return;
    const dx = event.clientX - drag.startX;
    if (!drag.moved && Math.abs(dx) < DRAG_THRESHOLD_PX) return;
    if (!drag.moved) {
      drag.moved = true;
      track.setPointerCapture(drag.id);
      root.classList.add('is-dragging');
    }
    x = wrap(drag.base + dx);
    gsap.set(track, { x });
  });
  const endDrag = () => {
    if (drag?.moved) {
      // Swallow the click that a drag would otherwise produce.
      track.addEventListener('click', (e) => e.stopPropagation(), { capture: true, once: true });
      setTimeout(() => root.classList.remove('is-dragging'), 0);
    }
    drag = null;
  };
  track.addEventListener('pointerup', endDrag);
  track.addEventListener('pointercancel', endDrag);

  // Per-layer parallax with an elastic settle (fine pointers only).
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let activeCard = null;
    const settle = (card) =>
      gsap.to(card.querySelectorAll('[data-review-layer]'), { x: 0, y: 0, duration: 1.2, ease: 'elastic.out(1, 0.4)', overwrite: true });

    track.addEventListener('pointermove', (event) => {
      if (drag?.moved) return;
      const card = event.target.closest('[data-review]');
      if (activeCard && activeCard !== card) settle(activeCard);
      activeCard = card;
      if (!card) return;
      const rect = card.getBoundingClientRect();
      const nx = (event.clientX - rect.left) / rect.width - 0.5;
      const ny = (event.clientY - rect.top) / rect.height - 0.5;
      for (const layer of card.querySelectorAll('[data-review-layer]')) {
        const depth = Number(layer.dataset.depth || 6);
        gsap.to(layer, { x: nx * depth, y: ny * depth, duration: 0.4, ease: 'power2.out', overwrite: true });
      }
    });
    track.addEventListener('pointerleave', () => {
      if (activeCard) settle(activeCard);
      activeCard = null;
    });
  }

  measure();
  new ResizeObserver(measure).observe(track);
  const stopWatching = whenVisible(root, (visible) => (visible ? gsap.ticker.add(tick) : gsap.ticker.remove(tick)));

  return {
    destroy() {
      stopWatching();
      gsap.ticker.remove(tick);
    },
  };
}

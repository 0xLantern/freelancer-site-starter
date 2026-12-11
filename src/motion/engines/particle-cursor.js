/**
 * ParticleCursor: the word LOOP in particles, riding along with the mouse pointer.
 *
 * At rest the particles hold the word just below-right of the pointer. When the pointer moves they
 * stream out into a tail along the path it just travelled, each one wiggling a little off the path,
 * so the tail bends with every turn. When the pointer stops the tail shortens and the particles
 * gather back into the letters.
 *
 * A fixed, pointer-events: none canvas with mix-blend-mode: difference, so the same white particles
 * read on dark and light sections. Only for a real mouse (hover + fine pointer) without reduced
 * motion; the native cursor stays. Sleeps when idle and while the tab is hidden.
 */
import { gsap } from 'gsap';
import { reduced, FONT } from '../core/motion.js';

const WORD = 'XD';
const FONT_PX = 24;
const SAMPLE_GAP = 2;
const DOT_PX = 1.4;
const MAX_DPR = 2;
const OFFSET_X = 14; // word sits below-right of the pointer
const OFFSET_Y = 22;

const SPEED_FOR_FULL_SWARM = 700; // px/s of smoothed pointer speed
const TAIL_PX = 170; // longest tail, measured along the pointer's path
const HISTORY_MAX = 240; // hard cap on kept pointer samples
const WIGGLE_PX = 5;

const SWARM_ATTACK_RATE = 25; // per second, movement turning the word into a tail
const SWARM_RELEASE_RATE = 2.4; // per second, settling back once still
const SPEED_SMOOTH_RATE = 20;
const VISIBLE_RATE = 8;
const ANCHOR_RATE = 34; // the word trails the raw pointer slightly instead of snapping to it
const FOLLOW_RATE = 16; // particles chasing their targets
const IDLE_SLEEP_S = 1.5;

const ease = (rate, dt) => Math.min(1, rate * dt);

function sampleWord(family) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const font = `800 ${FONT_PX}px ${family}`;
  ctx.font = font;
  const width = Math.ceil(ctx.measureText(WORD).width) + 4;
  const height = Math.ceil(FONT_PX * 1.3);
  canvas.width = width;
  canvas.height = height;
  ctx.font = font; // resizing a canvas resets its context state
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff';
  ctx.fillText(WORD, 2, height / 2);

  const pixels = ctx.getImageData(0, 0, width, height).data;
  const points = [];
  for (let y = 0; y < height; y += SAMPLE_GAP) {
    for (let x = 0; x < width; x += SAMPLE_GAP) {
      if (pixels[(y * width + x) * 4 + 3] > 110) points.push({ fx: x, fy: y - height / 2 });
    }
  }
  return points;
}

export function initParticleCursor(canvas) {
  if (!canvas) return null;
  if (reduced || !matchMedia('(hover: hover) and (pointer: fine)').matches) {
    canvas.hidden = true;
    return null;
  }

  const ctx = canvas.getContext('2d');
  // Rank = place along the tail. Sorted, so one forward walk of the path serves every particle.
  const particles = sampleWord(FONT)
    .map((point) => ({ ...point, x: 0, y: 0, rank: Math.random(), phase: Math.random() * Math.PI * 2 }))
    .sort((a, b) => a.rank - b.rank);

  let width = 0;
  let height = 0;
  let pointer = null;
  let anchor = null;
  let history = []; // newest first
  let speed = 0;
  let swarm = 0;
  let visible = 0;
  let targetVisible = 0;
  let lastMove = 0;
  let running = false;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    if (visible < 0.01) return;
    ctx.fillStyle = `rgba(255,255,255,${visible})`;
    ctx.beginPath();
    for (const p of particles) ctx.rect(p.x - DOT_PX / 2, p.y - DOT_PX / 2, DOT_PX, DOT_PX);
    ctx.fill();
  }

  function tick(time, deltaMs) {
    if (!pointer) return;
    const dt = Math.min(deltaMs / 1000, 0.05) || 1 / 60;

    // Pointer path, newest first, trimmed to a little more than the longest tail.
    const last = history[0];
    const moved = last ? Math.hypot(pointer.x - last.x, pointer.y - last.y) : 0;
    if (!last || moved > 0.5) history.unshift({ x: pointer.x, y: pointer.y });
    const lengths = [];
    let total = 0;
    for (let i = 0; i < history.length - 1; i++) {
      const length = Math.hypot(history[i + 1].x - history[i].x, history[i + 1].y - history[i].y);
      if (total > TAIL_PX + 40) {
        history.length = i + 1;
        break;
      }
      lengths.push(length);
      total += length;
    }
    if (history.length > HISTORY_MAX) history.length = HISTORY_MAX;

    speed += (moved / dt - speed) * ease(SPEED_SMOOTH_RATE, dt);
    const wanted = Math.min(1, speed / SPEED_FOR_FULL_SWARM);
    swarm += (wanted - swarm) * ease(wanted > swarm ? SWARM_ATTACK_RATE : SWARM_RELEASE_RATE, dt);
    visible += (targetVisible - visible) * ease(VISIBLE_RATE, dt);
    anchor.x += (pointer.x - anchor.x) * ease(ANCHOR_RATE, dt);
    anchor.y += (pointer.y - anchor.y) * ease(ANCHOR_RATE, dt);

    const tail = TAIL_PX * swarm;
    const follow = ease(FOLLOW_RATE, dt);
    let segment = 0;
    let walked = 0;
    for (const p of particles) {
      let tx = anchor.x + OFFSET_X + p.fx;
      let ty = anchor.y + OFFSET_Y + p.fy;
      if (swarm > 0.01 && lengths.length) {
        const distance = p.rank * tail;
        while (segment < lengths.length - 1 && walked + lengths[segment] < distance) walked += lengths[segment++];
        const a = history[segment];
        const b = history[segment + 1];
        const length = lengths[segment] || 1;
        const u = Math.min(1, (distance - walked) / length);
        const wiggle = Math.sin(time * 7 + p.phase) * WIGGLE_PX * (0.4 + p.rank);
        const sx = a.x + (b.x - a.x) * u - ((b.y - a.y) / length) * wiggle;
        const sy = a.y + (b.y - a.y) * u + ((b.x - a.x) / length) * wiggle;
        tx += (sx - tx) * swarm;
        ty += (sy - ty) * swarm;
      }
      p.x += (tx - p.x) * follow;
      p.y += (ty - p.y) * follow;
    }
    draw();

    const settled = swarm < 0.005 && Math.abs(visible - targetVisible) < 0.005;
    if (settled && time - lastMove > IDLE_SLEEP_S) sleep();
  }

  function wake() {
    if (running || document.hidden) return;
    running = true;
    gsap.ticker.add(tick);
  }
  function sleep() {
    running = false;
    gsap.ticker.remove(tick);
  }

  function onMove(event) {
    pointer = { x: event.clientX, y: event.clientY };
    if (!anchor) {
      anchor = { ...pointer };
      for (const p of particles) {
        p.x = anchor.x + OFFSET_X + p.fx;
        p.y = anchor.y + OFFSET_Y + p.fy;
      }
    }
    targetVisible = 1;
    lastMove = gsap.ticker.time;
    wake();
  }
  function onLeave() {
    targetVisible = 0;
    lastMove = gsap.ticker.time;
    wake();
  }
  function onVisibility() {
    if (document.hidden) sleep();
    else wake();
  }

  resize();
  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', onMove, { passive: true });
  document.documentElement.addEventListener('mouseleave', onLeave);
  document.addEventListener('visibilitychange', onVisibility);

  return {
    destroy() {
      sleep();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('mouseleave', onLeave);
      document.removeEventListener('visibilitychange', onVisibility);
    },
  };
}

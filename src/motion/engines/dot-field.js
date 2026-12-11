/**
 * DotField: a fixed full-page lattice of small diamonds (every other row offset, like a screen
 * pattern) with a click ripple.
 *
 * The grid is drawn once. A click sends a ring wave out from the pointer: dots in the ring are
 * pushed outward and light up in the accent colour, then settle. The ticker only runs while a
 * ripple is alive. The grid shows through every section with a transparent background.
 */
import { gsap } from 'gsap';
import { reduced, theme, rgbList, onThemeChange } from '../core/motion.js';

const GAP_PX = 26;
const DOT_PX = 2.6;
const BASE_ALPHA = 0.08;
const LIFE_S = 1.2;
const REACH_PX = 180; // how far the wave front travels
const BAND_PX = 30; // width of the lit ring
const PUSH_PX = 12;
const MAX_RIPPLES = 5;

/** Adds a diamond (a square turned 45 degrees) of the given width, centred on x, y, to the path. */
function diamond(ctx, x, y, size) {
  const r = size * 0.75;
  ctx.moveTo(x, y - r);
  ctx.lineTo(x + r, y);
  ctx.lineTo(x, y + r);
  ctx.lineTo(x - r, y);
  ctx.closePath();
}

export function initDotField(canvas) {
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');
  const ripples = [];
  let width = 0;
  let height = 0;
  let running = false;

  function draw(now) {
    ctx.clearRect(0, 0, width, height);
    const fg = rgbList(theme().fg);
    const accent = rgbList(theme().accent);
    const lit = [];

    ctx.fillStyle = `rgba(${fg},${BASE_ALPHA})`;
    ctx.beginPath();
    for (let y = GAP_PX / 2, row = 0; y < height; y += GAP_PX, row++) {
      for (let x = GAP_PX / 2 + (row % 2) * (GAP_PX / 2); x < width; x += GAP_PX) {
        let dx = 0;
        let dy = 0;
        let glow = 0;
        for (const ripple of ripples) {
          const t = (now - ripple.t0) / LIFE_S;
          const vx = x - ripple.x;
          const vy = y - ripple.y;
          const d = Math.hypot(vx, vy) || 1;
          const k = 1 - Math.abs(d - t * REACH_PX) / BAND_PX;
          if (k <= 0) continue;
          const strength = k * k * (1 - t);
          dx += (vx / d) * PUSH_PX * strength;
          dy += (vy / d) * PUSH_PX * strength;
          glow = Math.max(glow, strength);
        }
        if (glow > 0.03) lit.push(x + dx, y + dy, glow);
        else diamond(ctx, x, y, DOT_PX);
      }
    }
    ctx.fill();

    for (let i = 0; i < lit.length; i += 3) {
      const glow = lit[i + 2];
      const size = DOT_PX * (1 + glow);
      ctx.fillStyle = `rgba(${accent},${0.25 + 0.75 * glow})`;
      ctx.beginPath();
      diamond(ctx, lit[i], lit[i + 1], size);
      ctx.fill();
    }
  }

  function tick(time) {
    while (ripples.length && time - ripples[0].t0 > LIFE_S) ripples.shift();
    draw(time);
    if (!ripples.length) {
      gsap.ticker.remove(tick);
      running = false;
    }
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw(gsap.ticker.time);
  }

  function onPointerDown(event) {
    ripples.push({ x: event.clientX, y: event.clientY, t0: gsap.ticker.time });
    if (ripples.length > MAX_RIPPLES) ripples.shift();
    if (!running) {
      running = true;
      gsap.ticker.add(tick);
    }
  }

  resize();
  const offTheme = onThemeChange(() => draw(gsap.ticker.time));
  window.addEventListener('resize', resize);
  if (!reduced) window.addEventListener('pointerdown', onPointerDown);

  return {
    destroy() {
      offTheme();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerdown', onPointerDown);
      gsap.ticker.remove(tick);
    },
  };
}

/**
 * ParticleWord: a word drawn in particles on a 2D canvas.
 *
 * The word is rendered offscreen in the site font and sampled into points. Particles start scattered,
 * spring into the letters when the canvas scrolls into view, then breathe in place and scatter away
 * from the pointer. Characters from `accentFrom` on use the accent colour.
 * Paused offscreen; reduced motion draws the finished word once.
 */
import { gsap } from 'gsap';
import { reduced, theme, onThemeChange, FONT, whenVisible } from '../core/motion.js';

const SPRING = 0.075;
const DAMPING = 0.82;
const BREATHE_PX = 0.9;
const REPEL_RADIUS_PX = 80;
const REPEL_FORCE = 5.5;
const ASSEMBLE_STAGGER_S = 1.1;
const DOT_PX = 2;

export function initParticleWord(canvas, { word, accentFrom = -1 }) {
  if (!canvas || !word) return null;
  const ctx = canvas.getContext('2d');
  const family = FONT;

  let width = 0;
  let height = 0;
  let particles = [];
  let started = reduced;
  let startTime = 0;
  let pointer = null;

  function build() {
    const rect = canvas.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    if (!width || !height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const off = document.createElement('canvas');
    off.width = Math.ceil(width);
    off.height = Math.ceil(height);
    const o = off.getContext('2d', { willReadFrequently: true });
    o.font = `800 100px ${family}`;
    const size = Math.min(height * 0.8, ((width * 0.94) / o.measureText(word).width) * 100);
    o.font = `800 ${size}px ${family}`;
    o.textAlign = 'center';
    o.textBaseline = 'middle';
    o.fillStyle = '#fff';
    o.fillText(word, width / 2, height / 2);

    const left = width / 2 - o.measureText(word).width / 2;
    const accentX = accentFrom >= 0 ? left + o.measureText(word.slice(0, accentFrom)).width : Infinity;
    const gap = width < 640 ? 4 : 5;
    const pixels = o.getImageData(0, 0, off.width, off.height).data;

    particles = [];
    for (let y = 0; y < off.height; y += gap) {
      for (let x = 0; x < off.width; x += gap) {
        if (pixels[(y * off.width + x) * 4 + 3] < 128) continue;
        const settled = started; // a resize after the intro snaps straight into the letters
        particles.push({
          tx: x,
          ty: y,
          x: settled ? x : Math.random() * width,
          y: settled ? y : Math.random() * height,
          vx: 0,
          vy: 0,
          delay: settled ? 0 : Math.random() * ASSEMBLE_STAGGER_S,
          phase: Math.random() * Math.PI * 2,
          accent: x >= accentX,
        });
      }
    }
    draw();
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    const fg = `rgb(${theme().fg.join(',')})`;
    const accent = `rgb(${theme().accent.join(',')})`;
    for (const [isAccent, colour] of [[false, fg], [true, accent]]) {
      ctx.fillStyle = colour;
      ctx.globalAlpha = started ? 1 : 0.35;
      ctx.beginPath();
      for (const p of particles) if (p.accent === isAccent) ctx.rect(p.x - DOT_PX / 2, p.y - DOT_PX / 2, DOT_PX, DOT_PX);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function tick(time, deltaMs) {
    const k = Math.min(deltaMs / 16.67, 3); // tuned per 60fps frame
    const damping = Math.pow(DAMPING, k);
    const elapsed = time - startTime;
    for (const p of particles) {
      if (elapsed < p.delay) continue;
      let ax = (p.tx + Math.sin(time * 1.6 + p.phase) * BREATHE_PX - p.x) * SPRING;
      let ay = (p.ty + Math.cos(time * 1.3 + p.phase) * BREATHE_PX - p.y) * SPRING;
      if (pointer) {
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const d = Math.hypot(dx, dy);
        if (d < REPEL_RADIUS_PX && d > 0.01) {
          const force = (1 - d / REPEL_RADIUS_PX) * REPEL_FORCE;
          ax += (dx / d) * force;
          ay += (dy / d) * force;
        }
      }
      p.vx = (p.vx + ax * k) * damping;
      p.vy = (p.vy + ay * k) * damping;
      p.x += p.vx * k;
      p.y += p.vy * k;
    }
    draw();
  }

  build();
  new ResizeObserver(build).observe(canvas);
  const offTheme = onThemeChange(draw);
  if (reduced) return { destroy: offTheme };

  canvas.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
  });
  canvas.addEventListener('pointerleave', () => {
    pointer = null;
  });

  const stopWatching = whenVisible(
    canvas,
    (visible) => {
      if (visible && !started) {
        started = true;
        startTime = gsap.ticker.time;
      }
      visible ? gsap.ticker.add(tick) : gsap.ticker.remove(tick);
    },
    0.25,
  );

  return {
    destroy() {
      offTheme();
      stopWatching();
      gsap.ticker.remove(tick);
    },
  };
}

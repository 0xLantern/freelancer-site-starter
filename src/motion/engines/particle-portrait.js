/**
 * ParticlePortrait: a photo drawn as a grid of coloured dots (the About page portrait).
 *
 * The image is sampled on a square grid; each cell becomes one dot in that cell's colour. Dots
 * start scattered, spring into place when the canvas scrolls into view, then are pushed away from
 * the pointer and spring back. The loop sleeps once everything has settled.
 * Reduced motion: the finished portrait, drawn once.
 *
 * Markup: <canvas data-particle-portrait data-src="/path/to/square-image"></canvas>
 */
import { gsap } from 'gsap';
import { reduced, whenVisible } from '../core/motion.js';

const COLUMNS = 64;
const COLUMNS_MOBILE = 46;
const DOT_FILL = 0.62; // dot diameter as a share of its cell
const SPRING = 0.08;
const DAMPING = 0.8;
const REPEL_RADIUS_PX = 70;
const REPEL_FORCE = 5;
const SCATTER_PX = 90;
const STAGGER_S = 0.5;

export function initParticlePortrait(canvas) {
  if (!canvas?.dataset.src) return null;
  const ctx = canvas.getContext('2d');
  let dots = [];
  let size = 0;
  let cell = 0;
  let image = null;
  let started = reduced;
  let startTime = 0;
  let pointer = null;
  let running = false;
  let destroyed = false;

  function build() {
    if (!image) return;
    size = canvas.getBoundingClientRect().width;
    if (!size) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const columns = size < 360 ? COLUMNS_MOBILE : COLUMNS;
    cell = size / columns;
    const sample = document.createElement('canvas');
    sample.width = columns;
    sample.height = columns;
    const sctx = sample.getContext('2d', { willReadFrequently: true });
    sctx.drawImage(image, 0, 0, columns, columns);
    const pixels = sctx.getImageData(0, 0, columns, columns).data;

    dots = [];
    for (let row = 0; row < columns; row++) {
      for (let col = 0; col < columns; col++) {
        const i = (row * columns + col) * 4;
        if (pixels[i + 3] < 100) continue;
        // A round crop: corners of the square photo are left out.
        if (Math.hypot(col + 0.5 - columns / 2, row + 0.5 - columns / 2) > columns / 2) continue;
        const tx = (col + 0.5) * cell;
        const ty = (row + 0.5) * cell;
        dots.push({
          tx,
          ty,
          x: started ? tx : tx + (Math.random() - 0.5) * SCATTER_PX * 2,
          y: started ? ty : ty + (Math.random() - 0.5) * SCATTER_PX * 2,
          vx: 0,
          vy: 0,
          delay: started ? 0 : Math.random() * STAGGER_S,
          colour: `rgb(${pixels[i]},${pixels[i + 1]},${pixels[i + 2]})`,
        });
      }
    }
    draw();
  }

  function draw() {
    ctx.clearRect(0, 0, size, size);
    ctx.globalAlpha = started ? 1 : 0.25;
    const radius = (cell * DOT_FILL) / 2;
    for (const dot of dots) {
      ctx.fillStyle = dot.colour;
      ctx.beginPath();
      ctx.arc(dot.x, dot.y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function tick(time, deltaMs) {
    const k = Math.min(deltaMs / 16.67, 3);
    const damping = Math.pow(DAMPING, k);
    const elapsed = time - startTime;
    let moving = false;
    for (const dot of dots) {
      if (elapsed < dot.delay) {
        moving = true;
        continue;
      }
      let ax = (dot.tx - dot.x) * SPRING;
      let ay = (dot.ty - dot.y) * SPRING;
      if (pointer) {
        const dx = dot.x - pointer.x;
        const dy = dot.y - pointer.y;
        const d = Math.hypot(dx, dy);
        if (d < REPEL_RADIUS_PX && d > 0.01) {
          const force = (1 - d / REPEL_RADIUS_PX) * REPEL_FORCE;
          ax += (dx / d) * force;
          ay += (dy / d) * force;
        }
      }
      dot.vx = (dot.vx + ax * k) * damping;
      dot.vy = (dot.vy + ay * k) * damping;
      dot.x += dot.vx * k;
      dot.y += dot.vy * k;
      if (Math.abs(dot.vx) + Math.abs(dot.vy) > 0.02 || Math.abs(dot.tx - dot.x) > 0.3) moving = true;
    }
    draw();
    if (!moving && !pointer) sleep();
  }

  function wake() {
    if (running || !started || reduced) return;
    running = true;
    gsap.ticker.add(tick);
  }
  function sleep() {
    running = false;
    gsap.ticker.remove(tick);
  }

  const loader = new Image();
  loader.onload = () => {
    if (destroyed) return;
    image = loader;
    build();
    wake();
  };
  loader.src = canvas.dataset.src;

  const resizeObserver = new ResizeObserver(build);
  resizeObserver.observe(canvas);
  if (reduced) return { destroy: () => resizeObserver.disconnect() };

  canvas.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    wake();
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
      visible ? wake() : sleep();
    },
    0.2,
  );

  return {
    destroy() {
      destroyed = true;
      stopWatching();
      sleep();
      resizeObserver.disconnect();
    },
  };
}

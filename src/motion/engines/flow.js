/**
 * Flow: the footer backdrop, a lead's path drawn as a node-and-wire workflow in particles.
 *
 * Nodes (from data-labels) are square outlines made of dots, joined by dotted bezier wires.
 * Accent packets run along the wires every PACKET_EVERY_S; a node brightens when a packet lands.
 * The third node has a loop wire over it ("follow up until they answer"): about half the packets
 * go round it once. Dots drift slightly and are pushed away from the pointer.
 * 2D canvas on the GSAP ticker, paused offscreen; reduced motion draws one still frame.
 */
import { gsap } from 'gsap';
import { reduced, theme, rgbList, onThemeChange, FONT, whenVisible } from '../core/motion.js';

const NODE_DOT_GAP_PX = 6;
const WIRE_DOT_GAP_PX = 9;
const DOT_ALPHA = 0.22;
const WIRE_ALPHA = 0.16;
const PULSE_ALPHA = 0.85;
const PULSE_DECAY_PER_S = 1.6;
const PACKET_SPEED_PX_S = 170;
const PACKET_EVERY_S = 1.1;
const LOOP_NODE = 2;
const LOOP_CHANCE = 0.5;
const REPEL_RADIUS_PX = 90;
const REPEL_PX = 16;
const DRIFT_PX = 1.4;
const LABEL_ALPHA = 0.4;

function bezier(p0, p1, p2, p3, steps = 64) {
  const points = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const u = 1 - t;
    points.push({
      x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
      y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y,
    });
  }
  const lengths = [0];
  for (let i = 1; i < points.length; i++) {
    lengths.push(lengths[i - 1] + Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y));
  }
  return { points, lengths, total: lengths[lengths.length - 1] };
}

function pointAt(path, distance) {
  const { points, lengths } = path;
  let i = 1;
  while (i < lengths.length - 1 && lengths[i] < distance) i++;
  const span = lengths[i] - lengths[i - 1] || 1;
  const t = Math.min(1, Math.max(0, (distance - lengths[i - 1]) / span));
  return { x: points[i - 1].x + (points[i].x - points[i - 1].x) * t, y: points[i - 1].y + (points[i].y - points[i - 1].y) * t };
}

export function initFlow(canvas) {
  if (!canvas) return null;
  const labels = (canvas.dataset.labels || '').split('|').filter(Boolean);
  if (labels.length < 2) return null;

  const ctx = canvas.getContext('2d');
  const family = FONT;

  let width = 0;
  let height = 0;
  let nodes = [];
  let wires = [];
  let loop = null;
  let nodeDots = [];
  let wireDots = [];
  let packets = [];
  let sinceSpawn = PACKET_EVERY_S;
  let pointer = null;

  const labelFont = () => `600 ${width < 520 ? 10 : 12}px ${family}`;

  function layout() {
    const rect = canvas.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    if (!width || !height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const n = labels.length;
    const size = Math.max(26, Math.min(68, width / (n * 2.6)));
    const y = height * 0.58;
    // Keep the outer labels on screen: inset by at least half the widest label.
    ctx.font = labelFont();
    const halfLabel = Math.max(...labels.map((label) => ctx.measureText(label.toUpperCase()).width)) / 2;
    const inset = Math.max(width * 0.08, halfLabel + 8);
    nodes = labels.map((label, i) => ({ x: inset + (width - 2 * inset) * (i / (n - 1)), y, size, label, pulse: 0 }));

    nodeDots = [];
    nodes.forEach((node, index) => {
      const half = node.size / 2;
      for (let d = 0; d < node.size * 4; d += NODE_DOT_GAP_PX) {
        const side = Math.floor(d / node.size);
        const u = (d % node.size) - half;
        const [ox, oy] = [[u, -half], [half, u], [-u, half], [-half, -u]][side];
        nodeDots.push({ bx: node.x + ox, by: node.y + oy, node: index, phase: Math.random() * Math.PI * 2 });
      }
    });

    wires = [];
    for (let i = 0; i < n - 1; i++) {
      const a = { x: nodes[i].x + size / 2, y };
      const b = { x: nodes[i + 1].x - size / 2, y };
      const bend = (i % 2 ? 1 : -1) * size * 0.6;
      const reach = (b.x - a.x) * 0.45;
      wires.push(bezier(a, { x: a.x + reach, y: y + bend }, { x: b.x - reach, y: y - bend }, b));
    }
    const ln = nodes[Math.min(LOOP_NODE, n - 1)];
    const top = ln.y - size / 2;
    loop = bezier(
      { x: ln.x - size * 0.25, y: top },
      { x: ln.x - size * 1.3, y: top - size * 1.7 },
      { x: ln.x + size * 1.3, y: top - size * 1.7 },
      { x: ln.x + size * 0.25, y: top },
    );

    wireDots = [];
    for (const path of [...wires, loop]) {
      for (let d = WIRE_DOT_GAP_PX / 2; d < path.total; d += WIRE_DOT_GAP_PX) {
        const p = pointAt(path, d);
        wireDots.push({ bx: p.x, by: p.y, phase: Math.random() * Math.PI * 2 });
      }
    }
    packets = [];
    draw(0);
  }

  function offset(dot, time) {
    let x = dot.bx + Math.sin(time * 0.8 + dot.phase) * DRIFT_PX;
    let y = dot.by + Math.cos(time * 0.7 + dot.phase) * DRIFT_PX;
    if (pointer) {
      const dx = x - pointer.x;
      const dy = y - pointer.y;
      const d = Math.hypot(dx, dy);
      if (d < REPEL_RADIUS_PX && d > 0.01) {
        const push = (1 - d / REPEL_RADIUS_PX) * REPEL_PX;
        x += (dx / d) * push;
        y += (dy / d) * push;
      }
    }
    return [x, y];
  }

  function draw(time) {
    ctx.clearRect(0, 0, width, height);
    const fg = rgbList(theme().fg);
    const accent = rgbList(theme().accent);

    ctx.fillStyle = `rgba(${fg},${WIRE_ALPHA})`;
    ctx.beginPath();
    for (const dot of wireDots) {
      const [x, y] = offset(dot, time);
      ctx.rect(x - 1, y - 1, 2, 2);
    }
    ctx.fill();

    nodes.forEach((node, index) => {
      ctx.fillStyle = `rgba(${node.pulse > 0.05 ? accent : fg},${DOT_ALPHA + node.pulse * (PULSE_ALPHA - DOT_ALPHA)})`;
      ctx.beginPath();
      for (const dot of nodeDots) {
        if (dot.node !== index) continue;
        const [x, y] = offset(dot, time);
        ctx.rect(x - 1.25, y - 1.25, 2.5, 2.5);
      }
      ctx.fill();
    });

    ctx.font = labelFont();
    ctx.textAlign = 'center';
    ctx.fillStyle = `rgba(${fg},${LABEL_ALPHA})`;
    for (const node of nodes) ctx.fillText(node.label.toUpperCase(), node.x, node.y + node.size / 2 + 24);

    for (const packet of packets) {
      const p = pointAt(packet.onLoop ? loop : wires[packet.wire], packet.s);
      ctx.fillStyle = `rgba(${accent},0.25)`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgb(${accent})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function step(dt) {
    sinceSpawn += dt;
    if (sinceSpawn >= PACKET_EVERY_S) {
      sinceSpawn = 0;
      packets.push({ wire: 0, s: 0, onLoop: false, looped: false });
    }
    for (const node of nodes) node.pulse = Math.max(0, node.pulse - PULSE_DECAY_PER_S * dt);

    packets = packets.filter((packet) => {
      packet.s += PACKET_SPEED_PX_S * dt;
      const path = packet.onLoop ? loop : wires[packet.wire];
      if (packet.s < path.total) return true;
      packet.s = 0;
      if (packet.onLoop) {
        packet.onLoop = false; // back on the node: carry on along its outgoing wire
        return packet.wire < wires.length;
      }
      const arrived = packet.wire + 1;
      nodes[arrived].pulse = 1;
      if (arrived === LOOP_NODE && !packet.looped && Math.random() < LOOP_CHANCE) {
        packet.onLoop = true;
        packet.looped = true;
        packet.wire = arrived;
        return true;
      }
      packet.wire = arrived;
      return packet.wire < wires.length;
    });
  }

  function tick(time, deltaMs) {
    step(Math.min(deltaMs / 1000, 0.05));
    draw(time);
  }

  layout();
  new ResizeObserver(layout).observe(canvas);
  const offTheme = onThemeChange(() => draw(gsap.ticker.time));
  if (reduced) return { destroy: offTheme };

  // The canvas sits behind the closing copy, so listen on the whole footer.
  const host = canvas.parentElement;
  host.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
  });
  host.addEventListener('pointerleave', () => {
    pointer = null;
  });

  const stopWatching = whenVisible(canvas, (visible) => (visible ? gsap.ticker.add(tick) : gsap.ticker.remove(tick)));
  return {
    destroy() {
      offTheme();
      stopWatching();
      gsap.ticker.remove(tick);
    },
  };
}

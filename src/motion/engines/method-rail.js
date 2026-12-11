/**
 * Method rail: intro + three steps on a horizontal track, pinned while you scroll.
 *
 * One proxy `p` runs 0..n-1 (panel position) with a short hold on each panel. Every update writes
 *   track x            (-p * the section's width)
 *   --method-bg / fg   (interpolated through each panel's data-bg / data-fg)
 *   --method-progress  (the bottom line fill)
 * Under 768px or with reduced motion there is no pin: panels stack and take their own colours.
 */
import { gsap } from 'gsap';

const SCROLL_PER_PANEL = 1.6; // viewport heights of scroll per panel change (data-scroll-per-panel overrides)
const HOLD = 0.35; // timeline seconds to rest on each panel

export function initMethodRail(section) {
  if (!section) return null;
  const track = section.querySelector('[data-method-track]');
  const panels = [...track.children];
  const steps = panels.length - 1;
  if (steps < 1) return null;

  const mm = gsap.matchMedia();

  mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
    const bg = gsap.utils.interpolate(panels.map((panel) => panel.dataset.bg));
    const fg = gsap.utils.interpolate(panels.map((panel) => panel.dataset.fg));
    const proxy = { p: 0 };

    const apply = () => {
      const t = proxy.p / steps;
      gsap.set(track, { x: -proxy.p * section.clientWidth });
      section.style.setProperty('--method-bg', bg(t));
      section.style.setProperty('--method-fg', fg(t));
      section.style.setProperty('--method-progress', t);
    };

    const timeline = gsap.timeline({
      onUpdate: apply,
      scrollTrigger: {
        trigger: section,
        pin: true,
        scrub: 1,
        end: () => `+=${window.innerHeight * steps * (Number(section.dataset.scrollPerPanel) || SCROLL_PER_PANEL)}`,
        snap: { snapTo: 1 / steps, duration: { min: 0.2, max: 0.6 }, ease: 'power1.inOut' },
        invalidateOnRefresh: true,
      },
    });
    for (let i = 1; i <= steps; i++) {
      timeline.to(proxy, { p: i, duration: 1, ease: 'power2.inOut' }).to({}, { duration: HOLD });
    }
    apply();

    return () => {
      gsap.set(track, { clearProps: 'transform' });
      ['--method-bg', '--method-fg', '--method-progress'].forEach((name) => section.style.removeProperty(name));
    };
  });

  mm.add('(max-width: 767px), (prefers-reduced-motion: reduce)', () => {
    panels.forEach((panel) => {
      panel.style.background = panel.dataset.bg;
      panel.style.color = panel.dataset.fg;
    });
    return () =>
      panels.forEach((panel) => {
        panel.style.removeProperty('background');
        panel.style.removeProperty('color');
      });
  });

  return mm;
}

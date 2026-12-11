/**
 * Page motion for the home page and the main inner pages. Loaded only in the browser, after
 * hydration, by useHomeMotion(), and each engine starts only if its markup is on the page, so
 * none of it is in the prerendered HTML or the first paint.
 *
 * Order matters: the process rail's pin must exist before triggers below it are measured, and the
 * ink wipe measures the pinned section, so the rail comes first.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

import { initSmoothScroll } from './core/smooth-scroll.js';
import { scrambleOnScroll } from './core/scramble-text.js';
import { initDotField } from './engines/dot-field.js';
import { initParticleCursor } from './engines/particle-cursor.js';
import { initParticleWord } from './engines/particle-word.js';
import { initParticlePortrait } from './engines/particle-portrait.js';
import { initReviewsCarousel } from './engines/reviews-carousel.js';
import { initMethodRail } from './engines/method-rail.js';
import { initInkWipe } from './engines/ink-wipe.js';
import { initReveals } from './engines/reveal.js';
import { initDotBlobs } from './engines/dot-blob.js';
import { initFlow } from './engines/flow.js';
import { initMarquee } from './engines/marquee.js';
import { initFooterClocks } from './engines/footer-clocks.js';

gsap.registerPlugin(ScrollTrigger, SplitText);
// Mobile toolbars resize the viewport while scrolling; don't re-measure every pin for that.
ScrollTrigger.config({ ignoreMobileResize: true });

/** Starts every engine whose markup is present under root. Returns a teardown function. */
export async function bootHome(root = document, signal) {
  await document.fonts.ready; // SplitText and the particle text measure glyphs
  if (signal?.aborted) return () => {};
  const $ = (selector) => root.querySelector(selector);
  const started = [];
  const keep = (handle) => {
    if (handle) started.push(handle);
    return handle;
  };

  const lenis = initSmoothScroll();
  keep(initDotField($('[data-dot-field]')));
  keep(initParticleCursor($('[data-particle-cursor]')));
  const word = $('[data-particle-word]');
  keep(initParticleWord(word, { word: word?.dataset.word ?? '', accentFrom: Number(word?.dataset.accentFrom ?? -1) }));
  keep(initParticlePortrait($('[data-particle-portrait]')));
  keep(initReviewsCarousel($('[data-reviews]')));

  const rail = keep(initMethodRail($('[data-method]')));
  initInkWipe($('[data-ink]'), $('[data-method]'));
  initReveals(root);
  scrambleOnScroll(root);
  initDotBlobs(root);
  keep(initFlow($('[data-flow]')));
  keep(initMarquee($('[data-marquee]')));
  keep(initFooterClocks($('[data-clocks]')));

  ScrollTrigger.refresh();

  return () => {
    for (const handle of started) handle.destroy?.();
    rail?.revert?.();
    ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    lenis?.destroy();
  };
}

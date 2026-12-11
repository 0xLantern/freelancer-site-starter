/**
 * Blur-focus reveal: each [data-reveal] element's words rise and come into focus once it scrolls in.
 *
 * Screen readers get the sentence from a visually hidden copy; the split words are aria-hidden.
 * (aria-label on a bare <p> is not allowed, so it is not used.) Headings may carry aria-label, so
 * they get that instead: a hidden copy would put the sentence in the rendered DOM twice, and
 * crawlers that read the rendered heading would see it doubled.
 * CSS hides [data-reveal] while JS runs; reduced motion skips the split entirely.
 */
import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { reduced } from '../core/motion.js';
import { spokenText, srText } from '../core/a11y.js';

export function initReveals(root = document) {
  const elements = [...root.querySelectorAll('[data-reveal]')];
  if (reduced) return;

  for (const element of elements) {
    const visual = /^H[1-6]$/.test(element.tagName) ? labelHeading(element) : srText(element).visual;
    const split = new SplitText(visual, { type: 'words', tag: 'span', aria: 'none' });
    gsap.set(element, { opacity: 1 });
    gsap.from(split.words, {
      opacity: 0,
      y: '0.35em',
      filter: 'blur(8px)',
      duration: 1,
      ease: 'power3.out',
      stagger: 0.05,
      scrollTrigger: { trigger: element, start: 'top 88%', once: true },
    });
  }
}

/** Names the heading with aria-label and moves its content into an aria-hidden span to split. */
function labelHeading(heading) {
  heading.setAttribute('aria-label', spokenText(heading));
  const visual = document.createElement('span');
  visual.setAttribute('aria-hidden', 'true');
  visual.append(...heading.childNodes);
  heading.append(visual);
  return visual;
}

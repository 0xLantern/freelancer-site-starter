/**
 * Footer city clocks: local time in a few cities, re-rendered every 30 s and re-scrambled
 * whenever the minute changes.
 *
 * Markup: [data-clocks] > [data-clock data-tz="Area/City"] > [data-clock-time]
 * Cities and time zones live in the markup (IANA names). An unknown time zone hides its clock.
 */
import { createScrambleText } from '../core/scramble-text.js';

const REFRESH_MS = 30_000;

export function initFooterClocks(root) {
  if (!root) return null;

  const clocks = [];
  for (const clock of root.querySelectorAll('[data-clock]')) {
    const output = clock.querySelector('[data-clock-time]');
    try {
      const format = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: clock.dataset.tz });
      clocks.push({ format, scramble: createScrambleText(output, { duration: 0.7 }), last: '' });
    } catch {
      clock.hidden = true; // RangeError: not a valid IANA time zone
    }
  }
  if (!clocks.length) return null;

  function render() {
    const now = new Date();
    for (const clock of clocks) {
      const text = clock.format.format(now);
      if (text === clock.last) continue;
      clock.last = text;
      clock.scramble.play(text);
    }
  }

  render();
  const timer = setInterval(render, REFRESH_MS);
  return { destroy: () => clearInterval(timer) };
}

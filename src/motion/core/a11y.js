/**
 * Screen-reader text for elements whose visible characters are animated (word splits, scrambles).
 *
 * aria-label is only allowed on elements with a role, so labelling a bare <p> or <span> fails
 * axe / Lighthouse. Instead the visible content moves into an aria-hidden span and the real
 * sentence goes in a visually hidden sibling. Returns { visual, spoken }.
 */
/** Text as read aloud: a <br> counts as a space, so 'one<br>two' reads 'one two'. */
export function spokenText(element) {
  const copy = element.cloneNode(true);
  copy.querySelectorAll('br').forEach((br) => br.replaceWith(' '));
  copy.querySelectorAll('[aria-hidden="true"]').forEach((hidden) => hidden.remove());
  return copy.textContent.trim().replace(/\s+/g, ' ');
}

export function srText(element, text = spokenText(element)) {
  const visual = document.createElement('span');
  visual.setAttribute('aria-hidden', 'true');
  visual.append(...element.childNodes);
  const spoken = document.createElement('span');
  spoken.className = 'sr-only';
  spoken.textContent = text;
  element.append(visual, spoken);
  return { visual, spoken };
}

/**
 * Card-to-page morph for case studies, on top of the cross-document View
 * Transition in index.css. The clicked card's picture (ProjectVisual,
 * `data-cs-visual`) gets the name `cs-visual` just before the page swaps, and
 * the case study page gives its own picture the same name, so the browser
 * grows one into the other. Naming only the clicked card matters: a page may
 * show the same study twice, and two elements with one name cancel the whole
 * transition.
 *
 * Browsers without `pageswap` never fire it, and reduced motion turns the
 * navigation transition off in CSS, so both just get the ordinary page load.
 */
type PageSwap = Event & { activation?: { entry?: { url?: string } } | null };

export function initCaseStudyMorph(): void {
  if (typeof window === "undefined") return;
  let picked: HTMLElement | null = null;

  document.addEventListener("click", (e) => {
    const a = (e.target as Element | null)?.closest?.("a[href^='/case-studies/']");
    picked = a?.closest("article")?.querySelector<HTMLElement>("[data-cs-visual]") ?? null;
  });

  window.addEventListener("pageswap", (e) => {
    const url = (e as PageSwap).activation?.entry?.url;
    if (picked && url && new URL(url).pathname.startsWith("/case-studies/")) {
      picked.style.viewTransitionName = "cs-visual";
    }
  });

  // Coming back from the back/forward cache, the old name would still be set.
  window.addEventListener("pageshow", (e) => {
    if (e.persisted && picked) {
      picked.style.viewTransitionName = "";
      picked = null;
    }
  });
}

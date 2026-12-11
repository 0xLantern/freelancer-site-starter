import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { SpeedInsights } from "@vercel/speed-insights/react";
import { Analytics } from "@vercel/analytics/react";
import "@fontsource-variable/manrope";
import "@fontsource-variable/fraunces";
import "@fontsource/ibm-plex-sans-arabic/arabic-400.css";
import "@fontsource/ibm-plex-sans-arabic/arabic-600.css";
import "@fontsource/ibm-plex-sans-arabic/arabic-700.css";
import "./index.css";
import "./styles/portfolio.css";
// Eager, not only in the lazy Home chunk: without it the prerendered home page
// paints its motion canvases at 300x150 in the flow, and the hero jumps when
// the chunk's CSS lands (desktop CLS 0.52).
import "./styles/motion.css";
import App from "./App";
import { initCtaTracking } from "./lib/analytics";
import { initCaseStudyMorph } from "./lib/caseStudyMorph";
import { captureLanding } from "./lib/attribution";

// Before anything can navigate away: the first page of the visit and where it
// came from, for the enquiry form and WhatsApp (see lib/attribution.ts).
captureLanding();
initCtaTracking();
initCaseStudyMorph();

// Disarm the pre-hydration reveal fallback (see the inline <style> in
// index.html): once the bundle is executing, framer-motion owns the reveals.
document.documentElement.classList.add("js-ready");

const container = document.getElementById("root")!;
const tree = (
  <StrictMode>
    <App path={window.location.pathname} />
  </StrictMode>
);

// Attach to the streamed server markup instead of clearing it. Replacing the
// root removed the already-visible hero while the lazy route loaded, then
// repainted it as a second LCP candidate. Hydration preserves that first paint
// and React's useId values, including the workflow's accessible relationships.
// Vite's development template has no server markup, so it still uses createRoot.
const currentPath = window.location.pathname.replace(/\/$/, "") || "/";
if (container.dataset.prerenderPath === currentPath) {
  hydrateRoot(container, tree);
} else {
  // No matching snapshot (the dev server, or a path that was not prerendered):
  // render fresh. Preserve the elapsed entrance time rather than restarting
  // the word animation.
  document.documentElement.style.setProperty("--kw-t", `${Math.round(performance.now())}ms`);
  container.replaceChildren();
  createRoot(container).render(tree);
}

/**
 * Re-run the browser's scroll-to-fragment.
 *
 * Because the prerendered DOM is replaced, watch for the target to reappear
 * (routes are lazy chunks, so it is not
 * there on the first frame), scroll to it, then correct once more after
 * `load` in case images changed the layout underneath it. `scrollIntoView`
 * respects each section's `scroll-margin-top`, so the offset matches what an
 * in-page link produces. Any real scroll from the visitor cancels the whole
 * thing — they have said where they want to be.
 */
function scrollToHashTarget() {
  if (window.location.hash.length < 2) return;

  let id: string;
  try {
    id = decodeURIComponent(window.location.hash.slice(1));
  } catch {
    return;
  }

  let cancelled = false;
  const cancel = () => {
    cancelled = true;
    window.removeEventListener("wheel", cancel);
    window.removeEventListener("touchstart", cancel);
    window.removeEventListener("keydown", cancel);
  };
  window.addEventListener("wheel", cancel, { passive: true, once: true });
  window.addEventListener("touchstart", cancel, { passive: true, once: true });
  window.addEventListener("keydown", cancel, { once: true });

  const deadline = performance.now() + 4000;
  const settle = (el: Element) => {
    el.scrollIntoView({ block: "start", behavior: "auto" });
  };

  const tick = () => {
    if (cancelled) return;
    const el = document.getElementById(id);
    if (el) {
      settle(el);
      window.addEventListener(
        "load",
        () => {
          if (!cancelled) {
            const again = document.getElementById(id);
            if (again) settle(again);
          }
          cancel();
        },
        { once: true },
      );
      return;
    }
    if (performance.now() < deadline) requestAnimationFrame(tick);
    else cancel();
  };
  requestAnimationFrame(tick);
}

scrollToHashTarget();

// Vercel Speed Insights and Analytics. Both are no-ops off Vercel.
{
  const vercelRoot = document.createElement("div");
  vercelRoot.id = "vercel-root";
  document.body.appendChild(vercelRoot);
  // Outside Next.js the beacon cannot see the route, and every visit landed
  // in Speed Insights as "Unknown". Pages are full document loads (no client
  // router), so the path at load is the route; one entry per template.
  const route = currentPath.replace(/^(\/ar)?\/(case-studies|insights)\/[^/]+$/, "$1/$2/[slug]");
  // Analytics needs the path too: given a route, it only sends a pageview when both are set.
  createRoot(vercelRoot).render(
    <>
      <SpeedInsights route={route} />
      <Analytics route={route} path={window.location.pathname} />
    </>
  );
}

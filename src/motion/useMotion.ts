import { useEffect } from "react";

/**
 * Starts the home page motion after hydration. The engines (GSAP, Lenis) are a separate
 * chunk loaded here, so the prerendered HTML, first paint and SEO are unaffected, and a failure to
 * load them leaves the page fully usable.
 *
 * The abort signal matters in development, where StrictMode mounts effects twice: the first,
 * cancelled mount must not start engines (or tear down the second mount's ones).
 */
export function useHomeMotion() {
  useEffect(() => {
    const controller = new AbortController();
    let teardown: (() => void) | undefined;
    import("./boot-home.js")
      .then(({ bootHome }) => bootHome(document, controller.signal))
      .then((stop) => {
        if (controller.signal.aborted) stop();
        else teardown = stop;
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) console.error("home motion failed:", error);
      });
    return () => {
      controller.abort();
      teardown?.();
    };
  }, []);
}

/// <reference types="node" />
import { prerenderToNodeStream } from "react-dom/static";
import { renderToString } from "react-dom/server";
import App from "./App";
import { buildHeadTags } from "./lib/seo";

export { allRoutes, routeLastmod, isIndexable, setContentDate } from "./lib/seo";
export { insightsRss, llmsTxt } from "./lib/feeds";
export { SITE_ORIGIN } from "./lib/host";

/**
 * Wait for lazy routes before emitting static HTML. The streaming renderer
 * can leave a route in a hidden Suspense segment that needs an inline script
 * to become visible. Warm the lazy modules with the static API, then render
 * completed boundaries synchronously so content works without JavaScript and
 * can be hydrated without replacing the already-painted document.
 */
export async function render(path: string): Promise<{ html: string; head: string }> {
  const { prelude } = await prerenderToNodeStream(<App path={path} />);
  // Drain the prelude to resolve every lazy module. A second, synchronous
  // render then emits completed boundaries, with no stream-reveal scripts or
  // hidden segments (React 19 can include these even in a static prelude).
  for await (const chunk of prelude) void chunk;
  const html = renderToString(<App path={path} />);
  if (html.includes('<!--$!-->') || html.includes('<!--$?-->')) {
    throw new Error(`Unresolved Suspense boundary while prerendering ${path}`);
  }
  return { html, head: buildHeadTags(path) };
}

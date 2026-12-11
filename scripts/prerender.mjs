// Prerenders every route to a static HTML file in dist/ so crawlers and
// social scrapers receive the full, rendered page instead of an empty shell.
// Also emits a 404.html, a freshly-dated sitemap.xml, rss.xml and llms.txt.
// Runs after `vite build` (client) and `vite build --ssr` (server bundle).
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { gitDater } from "./git-dates.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const distDir = join(root, "dist");
const serverEntry = join(root, ".ssr-dist", "entry-server.js");

const { render, allRoutes, routeLastmod, isIndexable, insightsRss, llmsTxt, setContentDate, SITE_ORIGIN } = await import(pathToFileURL(serverEntry).href);

const template = await readFile(join(distDir, "index.html"), "utf-8");

if (!template.includes("<!--app-html-->")) {
  throw new Error("Template is missing the <!--app-html--> placeholder.");
}

// Sitemap dates (also the ProfilePage dateModified, via setContentDate).
//
// `lastmod` used to be the build date on every route that wasn't an article,
// so 36 of 47 URLs claimed to have changed every time the site was deployed —
// which teaches a crawler to ignore the field. It is the date of the last
// commit that touched the content behind the route instead, so it moves when
// the page's words move and not when a stylesheet does. Pages with their own
// date (articles, case studies, service pages) use it instead (routeLastmod).
// When the git date is unknown (a shallow clone's boundary, no git at all),
// the URL is listed without a lastmod rather than with a wrong one.
/** Last commit date (YYYY-MM-DD) touching any of these paths, or null. */
const lastCommitDate = gitDater(root);

/** The content file behind a route, for dating it. */
function sourcesFor(route) {
  const slug = route.replace(/^\/+|\/+$/g, "");
  if (slug === "pricing") return ["src/data/pricing.ts", "src/pages/Pricing.tsx"];
  if (slug === "about") return ["src/pages/About.tsx", "src/components/about/AboutIntro.tsx"];
  if (slug === "ar") return ["src/pages/HomeAr.tsx", "src/data/homeAr.ts", "src/data/servicePagesAr.ts"];
  if (slug.startsWith("ar/case-studies/")) return ["src/data/caseStudiesArText.ts", "src/data/content.ts"];
  if (slug === "ar/insights" || slug.startsWith("ar/insights/")) return ["src/data/insightsAr.ts", "src/data/insights.ts"];
  if (["ar/contact", "ar/pricing", "ar/about", "ar/services", "ar/case-studies"].includes(slug)) {
    return slug === "ar/pricing"
      ? ["src/data/pagesAr.ts", "src/data/pricing.ts", "src/pages/PricingAr.tsx"]
      : ["src/data/pagesAr.ts", "src/data/pricing.ts"];
  }
  if (slug.startsWith("ar/")) return ["src/data/servicePagesAr.ts"];
  if (slug === "case-studies") return ["src/data/content.ts"];
  if (slug.startsWith("case-studies/")) return ["src/data/content.ts", "src/pages/CaseStudyPage.tsx", "src/data/caseStudyEnquiries.ts"];
  if (slug === "insights" || slug.startsWith("insights/")) return ["src/data/insights.ts"];
  if (slug === "services") return ["src/pages/Services.tsx", "src/data/servicePages.ts", "src/data/portfolioExperience.ts"];
  if (slug === "contact") return ["src/pages/ContactPage.tsx", "src/components/Contact.tsx", "src/data/content.ts"];
  if (slug === "privacy" || slug === "terms") return ["src/pages/Legal.tsx"];
  if (slug === "") return ["src/pages/Home.tsx", "src/data/homeBento.ts", "src/data/portfolioExperience.ts", "src/data/content.ts"];
  // Service pages and the rest of the site's copy.
  return ["src/data/servicePages.ts", "src/data/content.ts"];
}

const dateCache = new Map();
function contentDate(route) {
  const key = sourcesFor(route).join("|");
  if (!dateCache.has(key)) dateCache.set(key, lastCommitDate(sourcesFor(route)));
  return dateCache.get(key);
}
/** The route's lastmod, or null when unknown. */
const lastmodOf = (route) => routeLastmod(route, contentDate(route));
/** A sitemap <lastmod> line, or nothing when the date is unknown. */
const lastmodTag = (route) => {
  const date = lastmodOf(route);
  return date ? `\n    <lastmod>${date}</lastmod>` : "";
};
// The structured data dates a page from the same source as its sitemap lastmod.
setContentDate(lastmodOf);

const routes = allRoutes();
for (const route of routes) {
  const { html, head } = await render(route);
  let page = template
    .replace("<!--app-head-->", head)
    .replace('<div id="root">', `<div id="root" data-prerender-path="${route}">`)
    .replace("<!--app-html-->", html);

  // Arabic routes render right-to-left in Arabic.
  if (route === "/ar" || route.startsWith("/ar/")) {
    page = page.replace('<html lang="en">', '<html lang="ar" dir="rtl">');
  }

  const outPath =
    route === "/"
      ? join(distDir, "index.html")
      : join(distDir, route, "index.html");

  await mkdir(dirname(outPath), { recursive: true });
  await writeFile(outPath, page, "utf-8");
  console.log(`  prerendered  ${route}  ->  ${outPath.replace(root, ".")}`);
}

// 404 page (Vercel serves /404.html for unmatched routes, with a 404 status).
const notFound = await render("/__not-found__");
const notFoundPage = template
  .replace("<!--app-head-->", notFound.head)
  .replace('<div id="root">', '<div id="root" data-prerender-path="/__not-found__">')
  .replace("<!--app-html-->", notFound.html);
await writeFile(join(distDir, "404.html"), notFoundPage, "utf-8");
console.log("  prerendered  404  ->  ./dist/404.html");

// Unlisted and noindex routes are prerendered but never advertised.
/**
 * Indexable pages that are static files in public/ rather than routes, so
 * allRoutes() never sees them. Add a path here (e.g. "/cv") to list it in
 * the sitemap and llms.txt with the title and description from its <head>.
 */
const STATIC_PAGES = await Promise.all(
  [].map(async (path) => {
    const html = await readFile(join(distDir, path, "index.html"), "utf-8");
    const pick = (re) => html.match(re)?.[1].replace(/&amp;/g, "&");
    const title = pick(/<title>(.*?)<\/title>/s);
    const description = pick(/<meta name="description" content="(.*?)"/s);
    if (!title || !description) throw new Error(`${path}: static page has no <title> or meta description`);
    return { path, title, description };
  }),
);
const indexableRoutes = [
  ...routes.filter((route) => isIndexable(route)),
  ...STATIC_PAGES.map((p) => p.path),
];
const urls = indexableRoutes
  .map((route) => {
    const loc = route === "/" ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${route}`;
    const priority = route === "/" ? "1.0" : "0.8";
    return `  <url>\n    <loc>${loc}</loc>${lastmodTag(route)}\n    <changefreq>monthly</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
  })
  .join("\n");
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
await writeFile(join(distDir, "sitemap.xml"), sitemap, "utf-8");
console.log(`  generated    sitemap.xml (${indexableRoutes.length} urls, newest lastmod ${indexableRoutes.map(lastmodOf).filter(Boolean).sort().pop()}, ${indexableRoutes.filter((r) => !lastmodOf(r)).length} without one)`);


// The Insights feed and the plain-text site map for AI assistants (lib/feeds.ts).
await writeFile(join(distDir, "rss.xml"), insightsRss(), "utf-8");
await writeFile(join(distDir, "llms.txt"), llmsTxt(STATIC_PAGES), "utf-8");
await writeFile(join(distDir, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`, "utf-8");
console.log("  generated    rss.xml, llms.txt, robots.txt");

console.log(`\nPrerendered ${routes.length} route(s) + 404.`);

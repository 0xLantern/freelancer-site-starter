/**
 * Two files written at build time by scripts/prerender.mjs, both from data the
 * site already has, so neither can drift from the pages:
 *
 * - /rss.xml: the Insights posts, newest first, for feed readers and
 *   newsletter tools.
 * - /llms.txt: a plain-text map of the site for AI assistants
 *   (https://llmstxt.org), using each page's own title and meta description.
 */
import { INSIGHTS } from "../data/insights";
import { SERVICE_PAGES } from "../data/servicePages";
import { allRoutes, getPageMeta, isIndexable } from "./seo";
import { SITE_ORIGIN } from "./host";
import { SITE } from "../site.config";

const xml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Posts are dated, not timed: 9:00 UTC keeps the day right for most readers. */
const rfc822 = (iso: string) => new Date(`${iso}T09:00:00Z`).toUTCString();

export function insightsRss(): string {
  const posts = [...INSIGHTS].sort((a, b) => b.date.localeCompare(a.date));
  const items = posts
    .map((p) => {
      const url = `${SITE_ORIGIN}/insights/${p.slug}`;
      return [
        "    <item>",
        `      <title>${xml(p.title)}</title>`,
        `      <link>${url}</link>`,
        `      <guid isPermaLink="true">${url}</guid>`,
        `      <pubDate>${rfc822(p.date)}</pubDate>`,
        `      <description>${xml(p.description)}</description>`,
        "    </item>",
      ].join("\n");
    })
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Insights - ${xml(SITE.name)}</title>
    <link>${SITE_ORIGIN}/insights</link>
    <atom:link href="${SITE_ORIGIN}/rss.xml" rel="self" type="application/rss+xml" />
    <description>${xml(getPageMeta("/insights").description)}</description>
    <language>en</language>
    <lastBuildDate>${rfc822(posts[0]?.date ?? "2026-01-01")}</lastBuildDate>
${items}
  </channel>
</rss>
`;
}

/** A page that is a static file in public/ (the freelance CV), read by scripts/prerender.mjs. */
export interface StaticPage {
  path: string;
  title: string;
  description: string;
}

export function llmsTxt(staticPages: StaticPage[] = []): string {
  const routes = allRoutes().filter(
    (r) => isIndexable(r) && r !== "/" && !r.startsWith("/ar"),
  );
  // The Arabic pages get their own section.
  const arabic = allRoutes().filter((r) => isIndexable(r) && (r === "/ar" || r.startsWith("/ar/")));
  const services = new Set(SERVICE_PAGES.map((p) => `/${p.slug}`));
  const line = (r: string) => {
    const m = getPageMeta(r);
    const title = (m.ogTitle ?? m.title).replace(` - ${SITE.name}`, "").replace(` | ${SITE.name}`, "");
    return `- [${title}](${SITE_ORIGIN}${r}): ${m.description}`;
  };
  const section = (name: string, list: string[]) =>
    list.length ? `## ${name}\n\n${list.map(line).join("\n")}\n` : "";

  const isCase = (r: string) => r.startsWith("/case-studies/");
  const isPost = (r: string) => r.startsWith("/insights/");
  return [
    `# ${SITE.name}`,
    "",
    `> ${getPageMeta("/").description}`,
    "",
    `${SITE.tagline}, based in ${SITE.location}. Starting prices are on the pricing and service pages; the contact page has every way to get in touch.`,
    "",
    section("Services", routes.filter((r) => services.has(r))),
    section("Case studies", routes.filter(isCase)),
    section("Insights", routes.filter(isPost)),
    `## Other pages\n\n${[
      `- [Home](${SITE_ORIGIN}/): ${getPageMeta("/").description}`,
      ...routes.filter((r) => !services.has(r) && !isCase(r) && !isPost(r)).map(line),
      ...staticPages.map((p) => `- [${p.title}](${SITE_ORIGIN}${p.path}): ${p.description}`),
    ].join("\n")}\n`,
    section("بالعربية (Arabic)", arabic),
    "",
  ].join("\n");
}

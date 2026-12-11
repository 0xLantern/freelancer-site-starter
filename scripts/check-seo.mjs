// Asserts the prerendered HTML still holds the invariants the SERP and screen
// readers depend on.
//
// Run: npm run check:seo  (also runs as part of npm run build)
//
// Why this exists. Every rule below was a real bug in this repo, found by hand,
// and every one of them is invisible: the page renders, the build passes, and
// the damage only shows up in a search result or a screen reader weeks later.
//
//   - Ten routes jumped h1 -> h3 because one shared card component hard-coded
//     its heading level.
//   - All 47 routes opened their outline with the site name, because the
//     profile rail rendered it as an h2.
//   - Eight titles ran past what Google shows, and a hard `.slice(0, 160)` on
//     the generated case-study descriptions ended one on "...and convers".
//   - Four case studies shared one description, so Google had four pages it
//     could not tell apart.
//   - Share cards: every page's og:image must exist in the build, be the
//     1200x630 a large preview needs, declare its real type, and stay under
//     300 KB, above which WhatsApp can drop the preview altogether.
//
// Checked against dist/, not the source, because the source is not what ships.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import sharp from "sharp";
import { join, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");

/** Google cuts the title near 600px, roughly 60 characters at typical widths. */
const TITLE_MAX = 60;
/** Descriptions past this are truncated in the result, so they should not exist. */
const DESCRIPTION_MAX = 160;
/** Above roughly this, WhatsApp can show a link with no image at all. */
const OG_IMAGE_MAX_BYTES = 300 * 1024;
// The domain from src/site.config.ts, so the check follows whatever you set there.
const SITE_HOST = readFileSync(join(root, "src", "site.config.ts"), "utf8").match(/host:\s*"([^"]+)"/)?.[1];
if (!SITE_HOST) throw new Error("check:seo — no host in src/site.config.ts");
const SITE_ORIGIN = `https://${SITE_HOST}`;
const ORIGINS = [SITE_ORIGIN];

const fail = [];
const check = (ok, message) => {
  if (!ok) fail.push(message);
};

const pages = [];
const walk = (dir) => {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full);
    else if (entry === "index.html") pages.push(full);
  }
};
walk(dist);

if (pages.length === 0) {
  console.error("check:seo — no prerendered pages found in dist/. Run the build first.");
  process.exit(1);
}

const decode = (s) =>
  s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&");

const titles = new Map();
/** Routes marked unlisted (noindex + nosnippet), and every page's HTML. */
const unlisted = [];
const htmlByRoute = new Map();
const descriptions = new Map();
/** Share images by dist path, checked once each after the page loop. */
const ogImages = new Map();

for (const file of pages) {
  // Forward slashes on every OS, so a route reads "/about" on Windows too.
  const route = "/" + relative(dist, file).replace(/\\/g, "/").replace(/index\.html$/, "").replace(/\/$/, "");
  const html = readFileSync(file, "utf8");

  const titleMatch = html.match(/<title>(.*?)<\/title>/s);
  const descMatch = html.match(/<meta name="description" content="(.*?)"/s);
  const canonical = html.match(/<link rel="canonical" href="(.*?)"/s);
  const robots = html.match(/<meta name="robots" content="(.*?)"/s);
  const noindex = (robots?.[1] ?? "").includes("noindex");
  htmlByRoute.set(route, html);
  if (noindex && (robots?.[1] ?? "").includes("nosnippet")) unlisted.push(route);

  check(Boolean(titleMatch), `${route}: no <title>`);
  check(Boolean(descMatch), `${route}: no meta description`);
  check(Boolean(canonical), `${route}: no canonical link`);

  const ogImage = html.match(/<meta property="og:image" content="(.*?)"/s)?.[1];
  const ogType = html.match(/<meta property="og:image:type" content="(.*?)"/s)?.[1];
  check(Boolean(html.match(/<meta property="og:title" content="(.+?)"/s)), `${route}: no og:title`);
  check(Boolean(ogImage), `${route}: no og:image`);
  if (ogImage) {
    const origin = ORIGINS.find((o) => ogImage.startsWith(`${o}/`));
    check(Boolean(origin), `${route}: og:image is not an absolute URL on ${ORIGINS.join(" or ")}`);
    if (origin) {
      const file = join(dist, decode(ogImage).replace(origin, "").split("?")[0]);
      if (!ogImages.has(file)) ogImages.set(file, { route, ogType });
    }
  }
  if (!titleMatch || !descMatch) continue;

  const title = decode(titleMatch[1]);
  const description = decode(descMatch[1]);

  check(
    title.length <= TITLE_MAX,
    `${route}: title is ${title.length} chars, over ${TITLE_MAX} — "${title}"`,
  );
  check(
    description.length <= DESCRIPTION_MAX,
    `${route}: description is ${description.length} chars, over ${DESCRIPTION_MAX}`,
  );
  // A description that trails off mid-thought is a truncation that escaped the
  // clamp in src/lib/seo.ts rather than a sentence someone wrote that way.
  check(
    !description.endsWith("..."),
    `${route}: description is cut short — "...${description.slice(-40)}"`,
  );

  // Indexable pages must be distinguishable from each other. 404 and any
  // noindex route are exempt: they are not competing for anything.
  if (!noindex) {
    if (titles.has(title)) fail.push(`${route}: title duplicates ${titles.get(title)} — "${title}"`);
    else titles.set(title, route);
    if (descriptions.has(description)) {
      fail.push(`${route}: description duplicates ${descriptions.get(description)}`);
    } else descriptions.set(description, route);
  }

  // Heading outline. The rail, the header and the boards all contribute
  // headings, so this only holds if every one of them behaves.
  const levels = [...html.matchAll(/<h([1-6])[ >]/g)].map((m) => Number(m[1]));
  const h1Count = levels.filter((l) => l === 1).length;
  check(h1Count === 1, `${route}: has ${h1Count} <h1> elements, expected exactly 1`);
  check(
    levels.length === 0 || levels[0] === 1,
    `${route}: outline opens with h${levels[0]} before its h1`,
  );
  let previous = 0;
  for (const level of levels) {
    if (previous && level > previous + 1) {
      fail.push(`${route}: heading level skips h${previous} -> h${level}`);
      break;
    }
    previous = level;
  }
}

// Structured data (schema-15). A JSON-LD block that fails to parse, or a
// reference to the person that points at nothing, is dropped by Google without
// a word. Checked per page, because Google reads each page on its own. Prices
// are check:pricing's job.
const PERSON_ID = `${SITE_ORIGIN}/#person`;
let jsonLdBlocks = 0;
for (const [route, html] of htmlByRoute) {
  const defined = new Set();
  const referenced = new Set();
  const visit = (node) => {
    if (Array.isArray(node)) return node.forEach(visit);
    if (!node || typeof node !== "object") return;
    const keys = Object.keys(node);
    if (node["@id"]) (keys.length === 1 ? referenced : defined).add(node["@id"]);
    if ([node["@type"]].flat().includes("Offer")) check(!("position" in node), `${route}: JSON-LD Offer has a position`);
    // Google's review-snippet policy: an Organization's own reviews are not eligible (gap1-5-06).
    check(!("aggregateRating" in node), `${route}: JSON-LD has an aggregateRating`);
    for (const key of keys) visit(node[key]);
  };
  for (const [, body] of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    jsonLdBlocks++;
    let data;
    try {
      data = JSON.parse(body);
    } catch (error) {
      fail.push(`${route}: JSON-LD does not parse (${error.message})`);
      continue;
    }
    for (const top of [data].flat()) {
      check(Boolean(top?.["@context"]), `${route}: JSON-LD block has no @context`);
      for (const item of top?.["@graph"] ?? []) {
        check(Boolean(item["@type"]), `${route}: JSON-LD @graph item ${item["@id"] ?? ""} has no @type`);
      }
    }
    visit(data);
  }
  if (referenced.has(PERSON_ID)) {
    check(defined.has(PERSON_ID), `${route}: JSON-LD references ${PERSON_ID}, which no node on the page defines`);
  }
}

for (const [file, { route, ogType }] of ogImages) {
  const name = relative(dist, file);
  if (!existsSync(file)) {
    fail.push(`${route}: og:image ${name} is not in the build`);
    continue;
  }
  const bytes = statSync(file).size;
  check(bytes <= OG_IMAGE_MAX_BYTES, `${name}: ${(bytes / 1024).toFixed(0)} KB, over the 300 KB WhatsApp previews allow`);
  const meta = await sharp(file).metadata();
  check(meta.width === 1200 && meta.height === 630, `${name}: ${meta.width}x${meta.height}, expected 1200x630`);
  const type = meta.format === "jpeg" ? "image/jpeg" : `image/${meta.format}`;
  check(ogType === type, `${route}: og:image:type says ${ogType}, but ${name} is ${type}`);
}

// Unlisted pages only stay unlisted while nothing advertises them: not the
// sitemap, and not a link from any other page a crawler can follow.
const sitemap = readFileSync(join(dist, "sitemap.xml"), "utf8");
// A URL may have no lastmod: prerender omits it when the git date is unknown (scripts/git-dates.mjs).
const sitemapDates = new Map(
  [...sitemap.matchAll(/<loc>([^<]+)<\/loc>(?:\s*<lastmod>([^<]+)<\/lastmod>)?/g)]
    .map(([, url, date]) => [new URL(url).pathname, date]),
);
for (const [route, html] of htmlByRoute) {
  if (!/^\/(ar\/)?(insights|case-studies)\/./.test(route)) continue;
  const updated = html.match(/"dateModified":"(\d{4}-\d{2}-\d{2})"/)?.[1];
  check(Boolean(updated), `${route}: article has no dateModified`);
  if (updated) {
    check(sitemapDates.get(route) === updated, `${route}: sitemap lastmod differs from article dateModified`);
  }
}
// An error page has no URL of its own, so it declares no canonical.
check(!readFileSync(join(dist, "404.html"), "utf8").includes('rel="canonical"'), "404.html: must not declare a canonical");
for (const route of unlisted) {
  check(!sitemap.includes(`${route}</loc>`), `${route}: unlisted but listed in sitemap.xml`);
  for (const [other, html] of htmlByRoute) {
    if (other === route) continue;
    // Two language versions of one unlisted page may link each other: neither is public.
    const family = (r) => r.split("/")[1];
    if (unlisted.includes(other) && family(other) === family(route)) continue;
    check(
      !new RegExp(`href="(${SITE_ORIGIN.replace(/\./g, "\\.")})?${route}["/#?]`).test(html),
      `${route}: unlisted but linked from ${other}`,
    );
  }
}

if (fail.length) {
  console.error(`check:seo — ${fail.length} problem(s) across ${pages.length} prerendered routes:\n`);
  for (const message of fail) console.error(`  ✗ ${message}`);
  process.exit(1);
}

console.log(
  `check:seo — ${pages.length} routes OK (titles, descriptions, canonicals, heading outline, ${ogImages.size} share images, ${jsonLdBlocks} JSON-LD blocks).`,
);

import { SERVICE_PAGES, getServicePage } from "../data/servicePages";
import { CASE_STUDIES, FAQS } from "../data/content";
import { CURRENCY, NONPROFIT, RATE_CARD, STARTER, UNIT_SCHEMA, aed, priceForSlug } from "../data/pricing";
import { INSIGHTS, INSIGHT_SLUGS_AR, getInsight } from "../data/insights";
import { INSIGHTS_AR, getInsightAr } from "../data/insightsAr";
import { SERVICE_PAGES_AR, getServicePageAr } from "../data/servicePagesAr";
import { FAQS_AR } from "../data/homeAr";
import { CASE_STUDIES_AR } from "../data/caseStudiesAr";
import { AR_PAGE_META, AR_PAGE_SLUGS, PRICING_AR, PRICING_FAQS_AR, isArPage, serviceNameAr, type ArPageSlug } from "../data/pagesAr";

import { SITE_ORIGIN, pathToSlug } from "./host";
import { SITE } from "../site.config";

export { SITE_ORIGIN };

export interface PageMeta {
  title: string;
  description: string;
  /** Absent only on the 404 page. */
  canonical?: string;
  ogTitle: string;
  /** Absolute URL of the social share image. Defaults to the site OG image. */
  ogImage?: string;
  /** Extra JSON-LD nodes serialized into the head (e.g. Service, FAQPage). */
  jsonLd?: Record<string, unknown>[];
  /** When true, emits robots noindex (e.g. 404). */
  noindex?: boolean;
  /**
   * Public by link but kept out of search and AI answers: noindex plus
   * nofollow/noarchive/nosnippet/noimageindex, and left out of the sitemap.
   * Implies `noindex`.
   */
  unlisted?: boolean;
  /** Open Graph locale for the route. Defaults to English. */
  locale?: "en_US" | "ar_AR";
  /** hreflang alternates (en/ar/x-default) for bilingual pages. */
  alternates?: { hreflang: string; href: string }[];
}

/** Reciprocal hreflang set for a page in AR_PAGE_SLUGS (contact, pricing, about...). */
function pageAlternates(slug: ArPageSlug): { hreflang: string; href: string }[] {
  return [
    { hreflang: "en", href: `${SITE_ORIGIN}/${slug}` },
    { hreflang: "ar", href: `${SITE_ORIGIN}/ar/${slug}` },
    { hreflang: "x-default", href: `${SITE_ORIGIN}/${slug}` },
  ];
}

/** FAQPage markup for a list that is rendered on the page it is attached to. */
function faqSchema(faqs: { q: string; a: string }[], inLanguage?: string) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    ...(inLanguage ? { inLanguage } : {}),
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

/**
 * A route's sitemap lastmod (the git date of its content). scripts/prerender.mjs
 * sets it before rendering; unset or unknown, structured data carries no such date.
 */
let contentDate: (path: string) => string | null | undefined = () => undefined;
export function setContentDate(fn: (path: string) => string | null): void {
  contentDate = fn;
}

/** ProfilePage for the About page, dated like its sitemap entry. */
function profilePage(path: string, name: string, inLanguage: "en" | "ar", mainEntity: Record<string, unknown>) {
  const url = `${SITE_ORIGIN}${path}`;
  const dateModified = contentDate(path);
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${url}#page`,
    url,
    name,
    inLanguage,
    isPartOf: { "@id": `${SITE_ORIGIN}/#website` },
    ...(dateModified ? { dateModified } : {}),
    mainEntity,
  };
}

/** Meta for /ar/<page>: Arabic title and description, reciprocal hreflang, FAQ markup where the page renders one. */
function arPageMeta(slug: ArPageSlug): PageMeta {
  const m = AR_PAGE_META[slug];
  const url = `${SITE_ORIGIN}/ar/${slug}`;
  const faqs = slug === "contact" ? FAQS_AR : slug === "pricing" ? PRICING_FAQS_AR : undefined;
  // Same page-level nodes as the English twins, in Arabic.
  const extra =
    slug === "about"
      ? [profilePage(`/ar/${slug}`, m.title, "ar", { "@id": `${SITE_ORIGIN}/#person` })]
      : slug === "pricing"
        ? [offerCatalog("ar")]
        : [];
  return {
    title: m.title,
    description: m.description,
    canonical: url,
    ogTitle: m.title,
    ogImage: ogCard(`ar-${slug}`),
    locale: "ar_AR",
    alternates: pageAlternates(slug),
    jsonLd: [
      ...extra,
      breadcrumb([
        { name: "الرئيسية", url: `${SITE_ORIGIN}/ar` },
        { name: m.crumb, url },
      ]),
      ...(faqs ? [faqSchema(faqs, "ar")] : []),
    ],
  };
}

/** Reciprocal hreflang set for a post, or none when it has no Arabic version. */
function insightAlternates(slug: string): { hreflang: string; href: string }[] | undefined {
  if (!(INSIGHT_SLUGS_AR as readonly string[]).includes(slug)) return undefined;
  return [
    { hreflang: "en", href: `${SITE_ORIGIN}/insights/${slug}` },
    { hreflang: "ar", href: `${SITE_ORIGIN}/ar/insights/${slug}` },
    { hreflang: "x-default", href: `${SITE_ORIGIN}/insights/${slug}` },
  ];
}

/** Reciprocal hreflang set for a case study; every published one has an Arabic version. */
function caseAlternates(slug: string): { hreflang: string; href: string }[] {
  return [
    { hreflang: "en", href: `${SITE_ORIGIN}/case-studies/${slug}` },
    { hreflang: "ar", href: `${SITE_ORIGIN}/ar/case-studies/${slug}` },
    { hreflang: "x-default", href: `${SITE_ORIGIN}/case-studies/${slug}` },
  ];
}

/** Reciprocal hreflang set for a service page that has an Arabic version. */
function serviceAlternates(slug: string): { hreflang: string; href: string }[] {
  if (!getServicePageAr(slug)) {
    return [
      { hreflang: "en", href: `${SITE_ORIGIN}/${slug}` },
      { hreflang: "x-default", href: `${SITE_ORIGIN}/${slug}` },
    ];
  }
  return [
    { hreflang: "en", href: `${SITE_ORIGIN}/${slug}` },
    { hreflang: "ar", href: `${SITE_ORIGIN}/ar/${slug}` },
    { hreflang: "x-default", href: `${SITE_ORIGIN}/${slug}` },
  ];
}

/**
 * Share cards. Every page shows public/brand/og/default.jpg (1200x630 JPEG,
 * under 300 KB). For a page-specific card, save <name>.jpg next to it and
 * return it from ogCard for that name.
 */
const OG_DIR = `${SITE_ORIGIN}/brand/og`;
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- the name is the hook for a per-page card
const ogCard = (_name: string) => `${OG_DIR}/default.jpg`;
const DEFAULT_OG_IMAGE = ogCard("home");

/**
 * Bump this when a share image changes. Facebook/WhatsApp/LinkedIn cache the
 * OG image by URL for weeks, so a versioned query string forces them to fetch
 * the current image instead of serving a stale (or wrong) cached one.
 */
const OG_IMAGE_VERSION = "1";

/** Absolute, cache-busted share-image URL for a page. */
function ogImageUrl(image?: string): string {
  return `${image ?? DEFAULT_OG_IMAGE}?v=${OG_IMAGE_VERSION}`;
}

/** BreadcrumbList JSON-LD from a trail of { name, url } items. */
function breadcrumb(trail: { name: string; url: string }[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((t, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: t.name,
      item: t.url,
    })),
  };
}

/**
 * Google cuts the SERP title at roughly 600px, which is about 60 characters at
 * typical widths. Where "<page> - <your name>" would run past that, the brand
 * suffix is the half worth dropping: the domain is already shown beside the
 * title, so the suffix is the only redundant part.
 */
const TITLE_MAX = 60;
function brandedTitle(title: string): string {
  const full = `${title} - ${SITE.name}`;
  return full.length <= TITLE_MAX ? full : title;
}

const HOME_CRUMB = { name: "Home", url: `${SITE_ORIGIN}/` };

/**
 * The client, named and linked as on the page, so the study is tied to a real
 * business rather than a bare string. Anonymised studies get none: their
 * `client` is a description ("A local home spa"), not an organisation's name.
 */
function caseClient(study: (typeof CASE_STUDIES)[number]): Record<string, unknown> {
  if (study.anonymised) return {};
  return { about: { "@type": "Organization", name: study.client, ...(study.url ? { url: study.url } : {}) } };
}

/** Your own profiles, from site.config.ts. Keep in step with the Person in index.html. */
const PERSON_SAME_AS = [SITE.linkedin, SITE.instagram].filter(Boolean);

/**
 * FAQPage schema for the page that actually renders these questions.
 *
 * It used to sit on `/`, which was true when the home page carried the FAQ
 * list. The list moved to `/contact` when the home page was compressed, and
 * the markup did not follow — so `/` was declaring nine questions a visitor
 * could not see there, which is exactly what Google's structured data policy
 * forbids. It is attached to `/contact` now, where FAQS is rendered.
 */
const FAQ_SCHEMA = faqSchema(FAQS, "en");

/**
 * A Schema.org Offer for one service's starting price.
 *
 * `minPrice` on a PriceSpecification rather than a flat `price`, because
 * every figure here is a floor. Publishing it as an exact price would be a
 * different claim, and the one thing worse than hiding a price is stating one
 * you will not honour.
 *
 * `priceValidUntil` is deliberately absent: these are standing rates, not a
 * promotion, and a stale date makes Google drop the offer entirely.
 */
function offerFor(pageSlug: string, url: string): Record<string, unknown> | null {
  const point = priceForSlug(pageSlug);
  if (!point) return null;
  const { unitText, recurring } = UNIT_SCHEMA[point.unit];
  return {
    "@type": "Offer",
    availability: "https://schema.org/InStock",
    url,
    priceSpecification: {
      "@type": recurring ? "UnitPriceSpecification" : "PriceSpecification",
      priceCurrency: CURRENCY,
      minPrice: point.from,
      valueAddedTaxIncluded: false,
      ...(recurring
        ? { billingIncrement: 1, unitText, referenceQuantity: { "@type": "QuantitativeValue", value: 1, unitText } }
        : { unitText }),
    },
  };
}

/**
 * Every published price as one catalogue, for the pricing page.
 *
 * This is the node an assistant reads when someone asks what a website costs
 * in your city: each entry pairs a service name with a number and a currency, so
 * the answer can be quoted without the model having to parse a table.
 */
function offerCatalog(lang: "en" | "ar"): Record<string, unknown> {
  // The Arabic catalogue names each service as its Arabic page does and links there.
  const base = lang === "ar" ? `${SITE_ORIGIN}/ar` : SITE_ORIGIN;
  const nameOf = (point: (typeof RATE_CARD)[number]) => (lang === "ar" ? serviceNameAr(point) : point.service);
  return {
    "@context": "https://schema.org",
    "@type": "OfferCatalog",
    name: lang === "ar" ? PRICING_AR.rateTitle : "Starting prices",
    url: `${base}/pricing`,
    provider: { "@id": `${SITE_ORIGIN}/#org` },
    // No `position`: schema.org defines it for ListItem and CreativeWork, not Offer.
    itemListElement: RATE_CARD.map((point) => ({
      "@type": "Offer",
      name: nameOf(point),
      availability: "https://schema.org/InStock",
      priceSpecification: {
        "@type": UNIT_SCHEMA[point.unit].recurring ? "UnitPriceSpecification" : "PriceSpecification",
        priceCurrency: CURRENCY,
        minPrice: point.from,
        unitText: UNIT_SCHEMA[point.unit].unitText,
        valueAddedTaxIncluded: false,
      },
      itemOffered: {
        "@type": "Service",
        name: nameOf(point),
        ...(point.pageSlug ? { url: `${base}/${point.pageSlug}` } : {}),
        provider: { "@id": `${SITE_ORIGIN}/#org` },
        areaServed: { "@type": "City", name: SITE.location },
      },
      eligibleCustomerType: "https://schema.org/Business",
    })),
  };
}

/**
 * The questions people type, answered in the words they would quote.
 *
 * Separate from the site-wide FAQS because these only make sense next to the
 * table: an assistant that lifts one of these answers should come away with a
 * figure and a currency, not a promise that someone will get back to them.
 */
/**
 * Exported because /pricing renders them. The FAQPage node below is only
 * legitimate while the page shows these questions to a visitor, so the data
 * and the markup read from the same array.
 */
const priceOf = (slug: string) => aed(RATE_CARD.find((p) => p.pageSlug === slug)?.from ?? 0);
export const PRICING_FAQS: { q: string; a: string }[] = [
  {
    q: "How much does a website cost?",
    a: `A website starts at ${priceOf("website-design")}. If the budget is tight, ${STARTER.name} is a fixed ${aed(STARTER.price)} for a one-page site. Every figure is a starting point; the exact price comes in a written quote after a free call.`,
  },
  {
    q: "What is the cheapest option for a small business?",
    a: `${STARTER.name}, at a fixed ${aed(STARTER.price)}: one page covering your offer, your proof and a way to contact you, owned outright by you.`,
  },
  {
    q: "Do you offer discounts for non-profits?",
    a: `Yes. ${NONPROFIT.who} pay ${NONPROFIT.label} on everything. A website is ${aed(RATE_CARD.find((p) => p.pageSlug === "website-design")!.from * NONPROFIT.rate)} instead of ${priceOf("website-design")}. Send proof of registration with your enquiry.`,
  },
  {
    q: "What do SEO and automation cost?",
    a: `SEO starts at ${priceOf("seo")} a month and automation at ${priceOf("automation")}. What you pay depends on scope, which a free call settles before anyone quotes.`,
  },
  {
    q: "Are these prices fixed?",
    a: "The published figures are floors, not quotes. After a free call you get a written quote with real scope at a fixed price, so the number you agree is the number you pay.",
  },
];

const HOME_META: PageMeta = {
  title: `${SITE.name} | Freelance Developer in ${SITE.location}`,
  description:
    `${SITE.name}, freelance developer in ${SITE.location}. Websites, SEO and automation for small businesses, with published starting prices.`,
  canonical: `${SITE_ORIGIN}/`,
  ogTitle: `${SITE.name} | Freelance Developer`,
  alternates: [
    { hreflang: "en", href: `${SITE_ORIGIN}/` },
    { hreflang: "ar", href: `${SITE_ORIGIN}/ar` },
    { hreflang: "x-default", href: `${SITE_ORIGIN}/` },
  ],
  // Note: the global #org + #website graph lives in index.html (applies to all routes).
};

// Lives in host.ts so the router can use it without loading this module's data.
export { pathToSlug };

/**
 * Sitemap lastmod prefers the page's own revision or publication date. The
 * fallback is the git date of its source files, or null when that is unknown
 * (scripts/git-dates.mjs), in which case the URL is listed without a lastmod.
 */
export function routeLastmod(path: string, fallback: string | null): string | null {
  const slug = pathToSlug(path);
  const service = slug.startsWith("ar/") ? getServicePageAr(slug.slice("ar/".length)) : getServicePage(slug);
  if (service) return service.updated;
  if (slug.startsWith("insights/") || slug.startsWith("ar/insights/")) {
    const post = getInsight(slug.slice(slug.indexOf("insights/") + "insights/".length));
    if (post) return post.updated ?? post.date;
  }
  if (slug.startsWith("case-studies/") || slug.startsWith("ar/case-studies/")) {
    const study = CASE_STUDIES.find((s) => s.slug === slug.slice(slug.indexOf("case-studies/") + "case-studies/".length));
    if (study) return study.updated ?? study.published;
  }
  return fallback;
}

/** All routes that should be prerendered, as absolute paths. */
export function allRoutes(): string[] {
  return [
    "/",
    "/about",
    "/services",
    "/pricing",
    "/contact",
    "/case-studies",
    ...CASE_STUDIES.map((study) => `/case-studies/${study.slug}`),
    "/insights",
    "/privacy",
    "/terms",
    ...INSIGHTS.map((p) => `/insights/${p.slug}`),
    ...SERVICE_PAGES.map((p) => `/${p.slug}`),
    "/ar",
    ...AR_PAGE_SLUGS.map((slug) => `/ar/${slug}`),
    ...CASE_STUDIES_AR.map((study) => `/ar/case-studies/${study.slug}`),
    ...INSIGHTS_AR.map((post) => `/ar/insights/${post.slug}`),
    ...SERVICE_PAGES_AR.map((p) => `/ar/${p.slug}`),
    ...UNLISTED_ROUTES,
  ];
}

/**
 * Prerendered so the link works, but never in the sitemap, never linked, and
 * never indexed. Add an X-Robots-Tag header for it in vercel.json if it must
 * stay out of search entirely.
 */
export const UNLISTED_ROUTES: string[] = [];

/** Whether a route belongs in the sitemap. */
export function isIndexable(path: string): boolean {
  const m = getPageMeta(path);
  return !m.noindex && !m.unlisted;
}

const HOME_ALTERNATES = [
  { hreflang: "en", href: `${SITE_ORIGIN}/` },
  { hreflang: "ar", href: `${SITE_ORIGIN}/ar` },
  { hreflang: "x-default", href: `${SITE_ORIGIN}/` },
];

const AR_HOME_META: PageMeta = {
  title: `تطوير المواقع وتحسين البحث | ${SITE.name}`,
  description:
    "تطوير مواقع للشركات الصغيرة، وتحسين ظهورها في نتائج البحث، وأتمتة الأعمال المتكررة، بأسعار بداية منشورة.",
  canonical: `${SITE_ORIGIN}/ar`,
  ogTitle: `تطوير المواقع وتحسين البحث | ${SITE.name}`,
  ogImage: ogCard("ar-home"),
  locale: "ar_AR",
  alternates: HOME_ALTERNATES,
};

const PRICING_META: PageMeta = {
  alternates: pageAlternates("pricing"),
  title: `Pricing - ${SITE.name}`,
  ogTitle: `Pricing - ${SITE.name}`,
  canonical: `${SITE_ORIGIN}/pricing`,
  ogImage: ogCard("pricing"),
  description: `Published starting prices for websites, SEO and automation. Websites from ${priceOf("website-design")}, ${STARTER.name} at ${aed(STARTER.price)}. ${NONPROFIT.label} for non-profits.`,
  jsonLd: [
    offerCatalog("en"),
    faqSchema(PRICING_FAQS, "en"),
    breadcrumb([HOME_CRUMB, { name: "Pricing", url: `${SITE_ORIGIN}/pricing` }]),
  ],
};

const ABOUT_TITLE = `About ${SITE.name} | Freelance Developer`;
/** A function, not a constant: the ProfilePage date is only known once prerender sets contentDate. */
const aboutMeta = (): PageMeta => ({
  alternates: pageAlternates("about"),
  title: ABOUT_TITLE,
  description:
    `${SITE.name} is a freelance developer in ${SITE.location}. Websites, SEO and automation for small businesses, on-site or remote.`,
  canonical: `${SITE_ORIGIN}/about`,
  ogTitle: `About ${SITE.name}`,
  ogImage: ogCard("about"),
  jsonLd: [
    profilePage("/about", ABOUT_TITLE, "en", {
      "@type": "Person",
      "@id": `${SITE_ORIGIN}/#person`,
      name: SITE.name,
      jobTitle: SITE.tagline,
      address: { "@type": "PostalAddress", addressLocality: SITE.location },
      worksFor: { "@id": `${SITE_ORIGIN}/#org` },
      image: `${SITE_ORIGIN}/brand/portrait.svg`,
      url: `${SITE_ORIGIN}/about`,
      // Same profiles as the Person in index.html, so answer engines tie
      // this page to the same person.
      sameAs: PERSON_SAME_AS,
      knowsAbout: ["Web development", "SEO", "Automation"],
    }),
    breadcrumb([HOME_CRUMB, { name: "About", url: `${SITE_ORIGIN}/about` }]),
  ],
});

const CASE_STUDIES_META: PageMeta = {
  alternates: pageAlternates("case-studies"),
  title: `Case Studies - ${SITE.name}`,
  description:
    "Client work written up: the problem, what was built and what changed.",
  canonical: `${SITE_ORIGIN}/case-studies`,
  ogTitle: `Work - ${SITE.name}`,
  ogImage: ogCard("case-studies"),
  jsonLd: [
    breadcrumb([HOME_CRUMB, { name: "Case Studies", url: `${SITE_ORIGIN}/case-studies` }]),
  ],
};

const INSIGHTS_META: PageMeta = {
  title: `Insights - ${SITE.name}`,
  description:
    "Short, practical answers on websites, SEO and automation for small businesses.",
  canonical: `${SITE_ORIGIN}/insights`,
  ogTitle: `Insights - ${SITE.name}`,
  ogImage: ogCard("insights"),
  alternates: pageAlternates("insights"),
  jsonLd: [breadcrumb([HOME_CRUMB, { name: "Insights", url: `${SITE_ORIGIN}/insights` }])],
};

const PRIVACY_META: PageMeta = {
  title: `Privacy Policy - ${SITE.name}`,
  description:
    "How this site collects and uses information: contact enquiries, consent-based analytics, cookies, and your choices.",
  canonical: `${SITE_ORIGIN}/privacy`,
  ogTitle: `Privacy Policy - ${SITE.name}`,
  jsonLd: [breadcrumb([HOME_CRUMB, { name: "Privacy Policy", url: `${SITE_ORIGIN}/privacy` }])],
};

const TERMS_META: PageMeta = {
  title: `Terms of Use - ${SITE.name}`,
  description:
    "The terms for using this website: quotes, intellectual property, external links, liability, and governing law.",
  canonical: `${SITE_ORIGIN}/terms`,
  ogTitle: `Terms of Use - ${SITE.name}`,
  jsonLd: [breadcrumb([HOME_CRUMB, { name: "Terms of Use", url: `${SITE_ORIGIN}/terms` }])],
};

/**
 * Descriptions past ~160 characters get cut mid-word in the SERP. Cutting here
 * instead means the cut lands on a sentence or at worst a word boundary. A hard
 * `.slice(0, 160)` on the generated case-study descriptions had been ending one
 * of them on "...and convers".
 *
 * Applied in `buildHeadTags` so it covers generated and hand-written
 * descriptions alike; it is a no-op for anything already short enough.
 */
const DESCRIPTION_MAX = 160;
export function clampDescription(text: string): string {
  if (text.length <= DESCRIPTION_MAX) return text;
  const window = text.slice(0, DESCRIPTION_MAX + 1);
  const sentence = Math.max(
    window.lastIndexOf(". "),
    window.lastIndexOf("? "),
    window.lastIndexOf("! "),
  );
  if (sentence > DESCRIPTION_MAX / 2) return text.slice(0, sentence + 1);
  const word = window.lastIndexOf(" ");
  const cut = text.slice(0, word > 0 ? word : DESCRIPTION_MAX);
  return `${cut.replace(/[,;:\s]+$/, "")}...`;
}

export function getPageMeta(path: string): PageMeta {
  const slug = pathToSlug(path);
  if (slug === "") return HOME_META;
  if (slug === "services" || slug === "contact") {
    const title = slug === "services" ? "Services" : "FAQs & Contact";
    return {
      title: brandedTitle(slug === "services" ? "Websites, SEO & Automation" : "Contact & FAQs"),
      ogTitle: `${title} - ${SITE.name}`,
      ogImage: ogCard(slug),
      canonical: `${SITE_ORIGIN}/${slug}`,
      alternates: pageAlternates(slug),
      description: slug === "services"
        ? "Websites, SEO and automation for small businesses. Compare services, starting prices and case studies."
        : `Contact ${SITE.name}: send a message, use WhatsApp, or read the questions people ask first.`,
      jsonLd: [
        breadcrumb([HOME_CRUMB, { name: title, url: `${SITE_ORIGIN}/${slug}` }]),
        // The FAQ list renders here, so the markup belongs here.
        ...(slug === "contact" ? [FAQ_SCHEMA] : []),
      ],
    };
  }
  if (slug === "pricing") return PRICING_META;
  if (slug === "about") return aboutMeta();
  if (slug === "case-studies") return CASE_STUDIES_META;
  if (slug.startsWith("case-studies/")) {
    const study = CASE_STUDIES.find((item) => item.slug === slug.slice("case-studies/".length));
    if (study) {
      const canonical = `${SITE_ORIGIN}/case-studies/${study.slug}`;
      // Built from the study's own fields. All four used to share one generic
      // sentence, which gave Google four pages it could not tell apart.
      const sector = study.location.split("·").pop()?.trim();
      // "a automotive business" otherwise — the sectors are author-written, so
      // the article has to be chosen at render time rather than stored.
      const article = sector && /^[aeiou]/i.test(sector) ? "an" : "a";
      return {
        title: brandedTitle(study.seoTitle ?? `${study.client} - ${study.category} case study`),
        description:
          study.metaDescription ??
          `${study.category} for ${study.client}${sector ? `, ${article} ${sector.toLowerCase()} business` : ""}. ${study.summary}`,
        canonical,
        ogTitle: `${study.client} - ${study.category} case study`,
        ogImage: ogCard(`case-${study.slug}`),
        alternates: caseAlternates(study.slug),
        jsonLd: [
          {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: study.title ?? `${study.client}: ${study.category}`,
            description: study.summary,
            inLanguage: "en",
            image: ogCard(`case-${study.slug}`),
            datePublished: study.published,
            // Same date as the sitemap lastmod (routeLastmod).
            dateModified: study.updated ?? study.published,
            author: { "@id": `${SITE_ORIGIN}/#person` },
            publisher: { "@id": `${SITE_ORIGIN}/#org` },
            mainEntityOfPage: canonical,
            ...caseClient(study),
          },
          breadcrumb([
            HOME_CRUMB,
            { name: "Case Studies", url: `${SITE_ORIGIN}/case-studies` },
            { name: study.client, url: canonical },
          ]),
        ],
      };
    }
  }
  if (slug === "insights") return INSIGHTS_META;
  if (slug === "privacy") return PRIVACY_META;
  if (slug === "terms") return TERMS_META;
  if (slug === "ar") return AR_HOME_META;

  if (slug.startsWith("ar/case-studies/")) {
    const study = CASE_STUDIES_AR.find((item) => item.slug === slug.slice("ar/case-studies/".length));
    if (study) {
      const canonical = `${SITE_ORIGIN}/ar/case-studies/${study.slug}`;
      const name = `دراسة حالة: ${study.client}`;
      const title = `${name} | ${SITE.name}`.length <= TITLE_MAX ? `${name} | ${SITE.name}` : name;
      return {
        title,
        description: study.metaDescription ?? study.summary,
        canonical,
        ogTitle: name,
        // shortcut: the English share card; make ar-case-* cards if Arabic shares matter.
        ogImage: ogCard(`case-${study.slug}`),
        locale: "ar_AR",
        alternates: caseAlternates(study.slug),
        jsonLd: [
          {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: study.title ?? `${study.client}: ${study.category}`,
            description: study.summary,
            inLanguage: "ar",
            image: ogCard(`case-${study.slug}`),
            datePublished: study.published,
            // The English study's dates: the Arabic text has no dates of its own yet.
            dateModified: study.updated ?? study.published,
            author: { "@id": `${SITE_ORIGIN}/#person` },
            publisher: { "@id": `${SITE_ORIGIN}/#org` },
            mainEntityOfPage: canonical,
            ...caseClient(study),
          },
          breadcrumb([
            { name: "الرئيسية", url: `${SITE_ORIGIN}/ar` },
            { name: AR_PAGE_META["case-studies"].crumb, url: `${SITE_ORIGIN}/ar/case-studies` },
            { name: study.client, url: canonical },
          ]),
        ],
      };
    }
  }

  if (slug.startsWith("ar/insights/")) {
    const post = getInsightAr(slug.slice("ar/insights/".length));
    if (post) {
      const canonical = `${SITE_ORIGIN}/ar/insights/${post.slug}`;
      const title = `${post.title} | ${SITE.name}`.length <= TITLE_MAX ? `${post.title} | ${SITE.name}` : post.title;
      return {
        title,
        description: post.description,
        canonical,
        ogTitle: post.title,
        // shortcut: the English share card; make ar-<slug> cards if Arabic shares matter.
        ogImage: ogCard(post.slug),
        locale: "ar_AR",
        alternates: insightAlternates(post.slug),
        jsonLd: [
          {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: post.title,
            description: post.description,
            inLanguage: "ar",
            // The English post's dates: the Arabic text has no dates of its own yet.
            datePublished: post.date,
            dateModified: post.updated ?? post.date,
            // By @id only: the shared Person is named once, in index.html, and a second
            // (Arabic) name on the same @id would conflict. The visible byline stays Arabic.
            author: { "@id": `${SITE_ORIGIN}/#person` },
            publisher: { "@id": `${SITE_ORIGIN}/#org` },
            mainEntityOfPage: canonical,
            image: ogCard(post.slug),
          },
          breadcrumb([
            { name: "الرئيسية", url: `${SITE_ORIGIN}/ar` },
            { name: AR_PAGE_META.insights.crumb, url: `${SITE_ORIGIN}/ar/insights` },
            { name: post.title, url: canonical },
          ]),
        ],
      };
    }
  }

  if (slug.startsWith("ar/") && isArPage(slug.slice("ar/".length))) {
    return arPageMeta(slug.slice("ar/".length) as ArPageSlug);
  }

  // Arabic service pages.
  if (slug.startsWith("ar/")) {
    const ar = getServicePageAr(slug.slice("ar/".length));
    if (ar) {
      const offer = offerFor(ar.slug, `${SITE_ORIGIN}/ar/${ar.slug}`);
      return {
        title: ar.metaTitle,
        description: ar.metaDescription,
        canonical: `${SITE_ORIGIN}/ar/${ar.slug}`,
        ogTitle: ar.metaTitle,
        ogImage: ogCard(`ar-${ar.slug}`),
        locale: "ar_AR",
        alternates: serviceAlternates(ar.slug),
        // Matches what the Arabic page actually renders, in Arabic. The English
        // twin has had this since it was written; the Arabic one had only the
        // site-wide organisation graph.
        jsonLd: [
          {
            "@context": "https://schema.org",
            "@type": "Service",
            name: ar.navLabel,
            serviceType: ar.navLabel,
            description: ar.lede,
            provider: { "@id": `${SITE_ORIGIN}/#org` },
            areaServed: { "@type": "City", name: SITE.location },
            url: `${SITE_ORIGIN}/ar/${ar.slug}`,
            // Same rate-card offer as the English twin, so the price the answer block quotes is machine-readable too.
            ...(offer ? { offers: offer } : {}),
          },
          faqSchema(ar.faqs, "ar"),
          breadcrumb([
            { name: "الرئيسية", url: `${SITE_ORIGIN}/ar` },
            { name: ar.navLabel, url: `${SITE_ORIGIN}/ar/${ar.slug}` },
          ]),
        ],
      };
    }
  }

  if (slug.startsWith("insights/")) {
    const post = getInsight(slug.slice("insights/".length));
    if (post) {
      const canonical = `${SITE_ORIGIN}/insights/${post.slug}`;
      return {
        title: brandedTitle(post.title),
        description: post.description,
        canonical,
        ogTitle: post.title,
        ogImage: ogCard(post.slug),
        alternates: insightAlternates(post.slug),
        jsonLd: [
          {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: post.title,
            description: post.description,
            inLanguage: "en",
            datePublished: post.date,
            dateModified: post.updated ?? post.date,
            author: { "@type": "Person", name: post.author, "@id": `${SITE_ORIGIN}/#person` },
            publisher: { "@id": `${SITE_ORIGIN}/#org` },
            mainEntityOfPage: canonical,
            image: ogCard(post.slug),
          },
          breadcrumb([
            HOME_CRUMB,
            { name: "Insights", url: `${SITE_ORIGIN}/insights` },
            { name: post.title, url: canonical },
          ]),
        ],
      };
    }
  }

  const page = getServicePage(slug);
  if (!page) {
    return {
      title: `Page Not Found - ${SITE.name}`,
      description:
        "This page could not be found. Return to the home page to see services, prices and work.",
      // No canonical: an error page has no URL of its own to point at (/404 returns 200).
      ogTitle: `Page Not Found - ${SITE.name}`,
      noindex: true,
    };
  }

  const canonical = `${SITE_ORIGIN}/${page.slug}`;
  return {
    title: page.metaTitle,
    description: page.metaDescription,
    canonical,
    ogTitle: page.ogTitle,
    ogImage: ogCard(page.slug),
    alternates: serviceAlternates(page.slug),
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "Service",
        name: page.jsonLdName,
        serviceType: page.jsonLdName,
        provider: { "@id": `${SITE_ORIGIN}/#org` },
        areaServed: { "@type": "City", name: SITE.location },
        url: canonical,
        description: page.metaDescription,
        // Only the pages whose service is on the rate card carry a price.
        // An Offer without one is worse than none: it tells a crawler there
        // is something to sell and then declines to say what it costs.
        ...(offerFor(page.slug, canonical) ? { offers: offerFor(page.slug, canonical) } : {}),
      },
      faqSchema(page.faqs, "en"),
      breadcrumb([HOME_CRUMB, { name: page.navLabel, url: canonical }]),
    ],
  };
}

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Robots directives for an unlisted page. Mirrored by X-Robots-Tag in vercel.json. */
export const UNLISTED_ROBOTS = "noindex, nofollow, noarchive, nosnippet, noimageindex, notranslate";

/** Build the per-route <head> markup injected into the prerendered HTML. */
/**
 * The organisation, person and website nodes, on every page, built from
 * site.config.ts. Other nodes point at them by @id (#org, #person, #website).
 */
const SITE_GRAPH = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_ORIGIN}/#org`,
      name: SITE.name,
      url: `${SITE_ORIGIN}/`,
      logo: `${SITE_ORIGIN}/brand/favicon/icon-512.png`,
      image: DEFAULT_OG_IMAGE,
      description: SITE.tagline,
      email: SITE.email,
      telephone: `+${SITE.whatsapp}`,
      address: { "@type": "PostalAddress", addressLocality: SITE.location },
      founder: { "@id": `${SITE_ORIGIN}/#person` },
      areaServed: { "@type": "City", name: SITE.location },
      sameAs: PERSON_SAME_AS,
    },
    {
      "@type": "Person",
      "@id": `${SITE_ORIGIN}/#person`,
      name: SITE.name,
      url: `${SITE_ORIGIN}/about`,
      image: `${SITE_ORIGIN}/brand/portrait.svg`,
      jobTitle: SITE.tagline,
      worksFor: { "@id": `${SITE_ORIGIN}/#org` },
      sameAs: PERSON_SAME_AS,
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_ORIGIN}/#website`,
      url: `${SITE_ORIGIN}/`,
      name: SITE.name,
      publisher: { "@id": `${SITE_ORIGIN}/#org` },
      inLanguage: ["en", "ar"],
    },
  ],
};

export function buildHeadTags(path: string): string {
  const m = getPageMeta(path);
  const description = clampDescription(m.description);
  const ogImage = ogImageUrl(m.ogImage);
  const locale = m.locale ?? "en_US";
  const localeAlternates = new Set<string>();
  if ((m.alternates ?? []).some((a) => a.hreflang === "ar") || locale === "ar_AR") {
    localeAlternates.add(locale === "ar_AR" ? "en_US" : "ar_AR");
  }
  const robots = m.unlisted
    ? UNLISTED_ROBOTS
    : m.noindex
      ? "noindex, follow"
      : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";
  const tags = [
    `<title>${esc(m.title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    ...(m.canonical ? [`<link rel="canonical" href="${esc(m.canonical)}" />`] : []),
    `<meta name="robots" content="${robots}" />`,
    `<meta name="googlebot" content="${m.unlisted ? robots : m.noindex ? "noindex, follow" : "index, follow"}" />`,
    ...(m.unlisted ? [`<meta name="bingbot" content="${robots}" />`] : []),
    ...(m.canonical ? [`<meta property="og:url" content="${esc(m.canonical)}" />`] : []),
    `<meta property="og:locale" content="${esc(locale)}" />`,
    ...[...localeAlternates].map((alt) => `<meta property="og:locale:alternate" content="${esc(alt)}" />`),
    `<meta property="og:title" content="${esc(m.ogTitle)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:image" content="${esc(ogImage)}" />`,
    `<meta property="og:image:secure_url" content="${esc(ogImage)}" />`,
    `<meta property="og:image:type" content="${ogImage.includes(".png") ? "image/png" : "image/jpeg"}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(m.ogTitle)}" />`,
    `<meta name="twitter:title" content="${esc(m.ogTitle)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    `<meta name="twitter:image" content="${esc(ogImage)}" />`,
    `<meta name="twitter:image:alt" content="${esc(m.ogTitle)}" />`,
  ];
  for (const a of m.alternates ?? []) {
    tags.push(`<link rel="alternate" hreflang="${esc(a.hreflang)}" href="${esc(a.href)}" />`);
  }
  // Feed readers find /rss.xml from the Insights pages.
  if (path === "/insights" || path.startsWith("/insights/")) {
    tags.push(`<link rel="alternate" type="application/rss+xml" title="Insights - ${esc(SITE.name)}" href="${SITE_ORIGIN}/rss.xml" />`);
  }
  tags.push(`<meta name="author" content="${esc(SITE.name)}" />`, `<meta property="og:site_name" content="${esc(SITE.name)}" />`);
  for (const node of [SITE_GRAPH, ...(m.jsonLd ?? [])]) {
    tags.push(
      `<script type="application/ld+json">${JSON.stringify(node)}</script>`,
    );
  }
  return tags.join("\n    ");
}

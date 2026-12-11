/**
 * Every published price, in one place.
 *
 * ONE SOURCE, TWO OUTPUTS. Amounts are stored as numbers, and both the visible
 * label and the Schema.org offer are derived from them, so the page and the
 * structured data cannot drift apart.
 *
 * SAMPLE FIGURES. Every number below is a placeholder. Replace each one with a
 * price you will actually honour before you publish: a price here is a
 * commitment to a stranger. `npm run check:pricing` checks that the services,
 * pages and prose that quote these figures still agree with them.
 */

/**
 * ISO 4217, for the structured data. Everything on the site is billed in it.
 * The Arabic pages write amounts in dirhams (aedAr in homeAr.ts): change that
 * too if you bill in another currency.
 */
export const CURRENCY = "AED";

/** What one "from" figure buys. */
export type PriceUnit = "project" | "month" | "day" | "video";

export interface PricePoint {
  /** Must match a title in SERVICES exactly, so the two can be joined. */
  service: string;
  /** The matching service page (its slug in servicePages.ts), where one exists. */
  pageSlug?: string;
  /** The floor, in whole dirhams. Real projects start here and go up. */
  from: number;
  unit: PriceUnit;
}

/** The rate card, smallest commitment first. */
export const RATE_CARD: PricePoint[] = [
  { service: "SEO", pageSlug: "seo", from: 1500, unit: "month" },
  { service: "Websites", pageSlug: "website-design", from: 2500, unit: "project" },
  { service: "Automation", pageSlug: "automation", from: 4000, unit: "project" },
];

/**
 * Thousands separators without `toLocaleString`.
 *
 * These pages are prerendered in Node and then hydrated in a browser. ICU data
 * differs between the two, so a locale-formatted number can render one way in
 * the HTML and another way in React, which is a hydration mismatch on a string
 * a customer is reading. Doing it by hand is boring and identical everywhere.
 */
export function aed(amount: number): string {
  const digits = String(amount);
  let out = "";
  for (let i = 0; i < digits.length; i++) {
    if (i > 0 && (digits.length - i) % 3 === 0) out += ",";
    out += digits[i];
  }
  return `${CURRENCY} ${out}`;
}

const UNIT_SUFFIX: Record<PriceUnit, string> = {
  project: "",
  month: " / month",
  day: " / day",
  video: " per video",
};

/** The visible label, e.g. "from AED 4,000" or "from AED 1,500 / month". */
export const priceLabel = (point: PricePoint): string =>
  `from ${aed(point.from)}${UNIT_SUFFIX[point.unit]}`;

/** Schema.org `unitCode`/`billingDuration` hints, for the offer nodes. */
export const UNIT_SCHEMA: Record<PriceUnit, { unitText: string; recurring: boolean }> = {
  project: { unitText: "project", recurring: false },
  month: { unitText: "month", recurring: true },
  day: { unitText: "day", recurring: false },
  video: { unitText: "video", recurring: false },
};

/** Look a service's price up by its title. Undefined when it has no floor. */
export const priceFor = (serviceTitle: string): PricePoint | undefined =>
  RATE_CARD.find((p) => p.service === serviceTitle);

/** The same, for a service page. Undefined when that page publishes no price. */
export const priceForSlug = (slug: string): PricePoint | undefined =>
  RATE_CARD.find((p) => p.pageSlug === slug);

/**
 * The budget option: one fixed-price product for someone who cannot spend
 * five figures. Everything in `includes` should restate a commitment the site
 * already makes; `excludes` names work the rate card prices separately.
 */
export const STARTER = {
  name: "The Starter",
  /** Fixed, not a floor. That distinction is the whole product. */
  price: 2500,
  slug: "starter",
  tagline: "A complete one-page website at a fixed price.",
  /** Why this is not simply the Websites service at its floor. */
  versus:
    "Websites start at AED 2,500 and go up with scope. The Starter is a one-page site at a scope fixed in advance, so the price cannot move.",
  includes: [
    "One page, built around your offer",
    "Your proof: your work, reviews and reasons to trust you",
    "A contact form and a WhatsApp button",
    "Mobile-first and fast to load",
    "Yours outright: the code, the accounts and the data",
  ],
  /** Named so a fixed scope stays fixed, each pointing at its real price. */
  excludes: [
    { what: "More pages, a shop or a booking system", instead: "Websites" },
    { what: "Ongoing search work", instead: "SEO" },
    { what: "Forms, CRMs or workflows behind the site", instead: "Automation" },
  ],
  who: [
    "You are starting out and need something real online",
    "Your old page no longer represents you",
    "You want one fixed quote, not a range",
  ],
};

/**
 * Package floors that are not a single service's floor. The Partner retainer
 * bundles ongoing work, so it has its own monthly floor. The Build has none:
 * it is priced from the rate card.
 */
export const PACKAGE_FLOORS = {
  partner: 2500,
};

/**
 * The reduced rate for organisations that are not trying to make money.
 *
 * Half price, stated as a rule rather than "get in touch and we'll see". A
 * discount you have to negotiate for is one most small charities will never
 * ask about, which defeats the point of having it.
 */
export const NONPROFIT = {
  /** Multiplier applied to every figure on the rate card. */
  rate: 0.5,
  label: "50% off",
  who: "Registered non-profits and charities",
  body:
    "Registered non-profits and charities pay 50% of every figure on this page. Send proof of registration with your enquiry and the proposal comes back at the reduced rate.",
  /** A worked example, so the discount is concrete rather than a percentage. */
  example: (point: PricePoint): string =>
    `${point.service} starts at ${aed(point.from)}, so ${aed(point.from * 0.5)} for a charity.`,
};

/** How pricing is talked about in prose, said the same way everywhere. */
export const PRICING = {
  /** Sits in a service page header, under the title. */
  meta: "Published starting prices · a fixed quote after a free call",
  /** Said once under the services grid. */
  line: "Every price on this site is a real starting point, published up front.",
  answer:
    "Starting prices are published so you can tell whether we are a fit before you talk to anyone. SEO starts at AED 1,500 a month, a website at AED 2,500 and automation at AED 4,000. The Starter is a fixed AED 2,500 for a one-page site, and registered non-profits and charities pay half. The exact price depends on scope, which a free call settles. You get a written quote at a fixed price.",
};

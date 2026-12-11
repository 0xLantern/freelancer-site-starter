import { Bot, Code2, HeartHandshake, ScanSearch, Sparkles, Store, type LucideIcon } from "lucide-react";
import { NONPROFIT, PACKAGE_FLOORS, PRICING, STARTER, aed, priceFor, priceForSlug, priceLabel } from "./pricing";
import { CONTACT } from "./contact";

export { PRICING };

// CONTACT lives in its own dependency-free module so the edge endpoints can
// import it without pulling this file's icon imports into their bundles.
export { CONTACT };

// The free-audit journey + what you actually receive — shared by the Contact
// section and the Packages "Audit" card so the promise never drifts between them.
export const AUDIT_STEPS = [
  "You send a short note about your business.",
  "We talk for 60 minutes, by phone or video call.",
  "Within 5 working days, you get a written plan.",
];
export const AUDIT_DELIVERABLES = [
  "A plain-English map of your website and tools",
  "3 quick wins you can act on right away",
  "A next-step plan you keep, whether you hire me or not",
];

export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "Pricing", href: "/pricing" },
  { label: "Case studies", href: "/case-studies" },
  { label: "Insights", href: "/insights" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export interface Service {
  icon: LucideIcon;
  title: string;
  tagline: string;
  description: string;
  /**
   * Starting price, e.g. "from AED 2,500". Filled in from the rate card in
   * pricing.ts by title, never typed here: the same number has to reach the
   * card, the service page and the Schema.org offer, and three copies of a
   * price is three chances to publish a stale one.
   */
  price?: string;
  featured?: boolean;
}

// Each title must match a `service` in RATE_CARD (pricing.ts) exactly.
const SERVICE_DEFS: Service[] = [
  {
    icon: Code2,
    title: "Websites",
    tagline: "A site that brings in enquiries.",
    description:
      "Fast, mobile-first websites with a clear page for each service and an easy way to get in touch.",
    featured: true,
  },
  {
    icon: ScanSearch,
    title: "SEO",
    tagline: "Be found by the people searching.",
    description:
      "Monthly search work: page structure, content and local listings, reported in plain language.",
  },
  {
    icon: Bot,
    title: "Automation",
    tagline: "Fewer manual steps.",
    description:
      "Forms, bookings and follow-ups connected, so every enquiry reaches the right place without copying and pasting.",
  },
];

/**
 * The services, each carrying its published starting price.
 *
 * Joined on rather than typed in: a service with no entry in the rate card
 * simply has no price, which is how a service can stay price-free without
 * needing a special case.
 */
export const SERVICES: Service[] = SERVICE_DEFS.map((service) => {
  const point = priceFor(service.title);
  return point ? { ...service, price: priceLabel(point) } : service;
});

export interface Outcome {
  no: string;
  title: string;
  promise: string;
  body: string;
  items: { label: string; href: string }[];
}

// The services, grouped by the outcome a client is buying. Every link must
// resolve to an existing service page.
export const OUTCOMES: Outcome[] = [
  {
    no: "01",
    title: "Get found",
    promise: "Be easy to find and easy to choose.",
    body: "A clear website and steady search work, so the people who need you can find you and get in touch.",
    items: [
      { label: "Websites", href: "/website-design" },
      { label: "SEO", href: "/seo" },
    ],
  },
  {
    no: "02",
    title: "Answer every enquiry",
    promise: "Nothing lost between the form and the reply.",
    body: "Forms, WhatsApp and email connected, so each enquiry lands in one place and gets a reply.",
    items: [{ label: "Automation", href: "/automation" }],
  },
  {
    no: "03",
    title: "Save time",
    promise: "Less copying, fewer reminders by hand.",
    body: "Bookings, reminders and follow-ups that run on their own, so your day goes on the work itself.",
    items: [{ label: "Automation", href: "/automation" }],
  },
];

// Creative work that supports all three outcomes — kept visible, not equal-billed.
export const CREATIVE_SUPPORT: { label: string; href: string }[] = [
  { label: "Copy and images for your pages", href: "/website-design" },
];

export interface Layer {
  no: string;
  name: string;
  items: string;
  blurb: string;
}

export const LAYERS: Layer[] = [
  {
    no: "01",
    name: "Foundation",
    items: "Website · hosting · email",
    blurb: "The base your business runs on.",
  },
  {
    no: "02",
    name: "Growth",
    items: "SEO · content · local listings",
    blurb: "The work that brings customers in.",
  },
  {
    no: "03",
    name: "Engine",
    items: "Forms · bookings · follow-ups",
    blurb: "The steps that run without you.",
  },
];

export interface Industry {
  icon: LucideIcon;
  name: string;
  blurb: string;
  worked?: string;
  /** Public client site for the `worked` reference, if any. */
  workedUrl?: string;
  mission?: boolean;
}

export const INDUSTRIES: Industry[] = [
  {
    icon: Store,
    name: "Local shops & cafés",
    blurb: "Sites that show what you sell, when you are open and how to order.",
  },
  {
    icon: Sparkles,
    name: "Clinics & wellness",
    blurb: "Booking forms, reminders and clear service pages.",
  },
  {
    icon: HeartHandshake,
    name: "Non-profits",
    blurb: "The same work at the non-profit rate.",
    mission: true,
  },
];

export interface CaseStudy {
  slug: string;
  /** ISO date the study went live on the site YYYY-MM-DD. */
  published: string;
  /**
   * ISO date of a meaningful revision (new results, corrected figures).
   * Absent unless that happened, as with insights.
   */
  updated?: string;
  client: string;
  location: string;
  category: string;
  challenge: string;
  summary: string;
  /**
   * SERP description, written to fit inside 160 characters. Without it the
   * description is assembled from `category`, `client`, `location` and
   * `summary`, which runs past the limit on every study and gets cut.
   */
  metaDescription?: string;
  approach: string[];
  relatedServices: string[];
  image?: string;
  /** The image file's own pixel size, for the <img> width and height. */
  imageSize?: { width: number; height: number };
  /** Metric-based proof (ad campaigns). Mutually exclusive with `scope`. */
  stats?: { value: string; label: string }[];
  /** What the stats measure: period, definitions, currency. Shown under them. */
  statsNote?: string;
  /** Scope-based proof (implementations) when there aren't vanity metrics. */
  scope?: string[];
  takeaway: string;
  /** Public client site to link out to, if any. */
  url?: string;
  /** Qualitative outcomes confirmed by the project owner, without invented metrics. */
  outcomes?: { title: string; detail: string }[];
  /** Where the outcomes come from, shown under them. Per study, so one client's caveat never appears on another's page. */
  outcomesNote?: string;
  /** The enquiry journey, when it is documented for this project. */
  journey?: { title: string; detail: string }[];
  /**
   * Studies written in four headed sections: Challenge
   * (`challenge`), What I did (`approach`), How I worked (this) and Results so
   * far or Starting point (`results`). When set, the page uses those headings.
   */
  howIWorked?: string;
  results?: { heading: "Results so far" | "Starting point"; text: string };
  /** The client's Arabic name, shown under the title with lang="ar" dir="rtl". */
  clientAr?: string;
  /** Images of the delivered work, shown below the sections. Pixel sizes stop layout shift. */
  gallery?: { src: string; alt: string; caption: string; width: number; height: number }[];
  /** Page headline, when it should say more than `client` (which stays short for cards, titles and breadcrumbs). */
  title?: string;
  /** The tools the work was built on, shown as a "Stack" panel. */
  stack?: string[];
  /** Shown as a "What I would do next" panel. */
  next?: string[];
  /** Shown in the page header beside `location`. */
  year?: string;
  role?: string;
  /** Tools credited under How I worked. */
  tools?: string[];
  /** Image grids by section. An item without `src` renders as a marked placeholder. */
  galleries?: { heading: string; note?: string; items: { src?: string; alt: string; caption: string }[] }[];
  /**
   * The client's own words, shown under the outcome. Only a real quote the
   * client approved for publication, never one written for them. Absent, the
   * page shows nothing.
   */
  clientQuote?: { text: string; name: string; role: string };
  /** Held back from the site (list, routes, sitemap) until the client approves it. */
  unpublished?: boolean;
  /**
   * The client is not named: `client` describes it ("A local bakery") instead.
   * The structured data then names no client organisation (seo.ts caseClient).
   */
  anonymised?: boolean;
  /** Search-result title, when the default "client - category case study" isn't the one wanted. Under 60 characters. */
  seoTitle?: string;
  /**
   * A short story rather than a project write-up: the page shows `challenge`
   * as what the client needed, `journey` as a dated timeline, then these.
   */
  story?: { neededLabel: string; timelineNote: string; fit: string[]; skills: string[]; reflection: string; cta: string };
}

/**
 * Every case study, including any held back with `unpublished` until a client
 * approves it. Pages and the sitemap read CASE_STUDIES below, never this.
 *
 * SAMPLE STUDIES. Both clients are fictional. Replace them with real projects,
 * and keep `client` matching any `caseStudyClient` in servicePages.ts.
 */
const ALL_CASE_STUDIES: CaseStudy[] = [
  {
    slug: "sample-website-redesign",
    published: "2026-01-15",
    client: "Example Bakery",
    title: "Example Bakery website redesign (sample)",
    location: "Your city · Bakery",
    category: "Website redesign",
    metaDescription:
      "Sample case study: a small bakery's website rebuilt around its menu, opening hours and cake orders. Replace it with your own project.",
    challenge:
      "The bakery's old site was slow on phones, kept the menu in a PDF and gave no clear way to order a cake.",
    summary:
      "A mobile-first site with the menu as a page, clear opening hours and a simple order form (sample).",
    approach: [
      "Turned the PDF menu into a page that loads fast on a phone",
      "Put opening hours, address and a map at the top of every page",
      "Added an order form for celebration cakes",
      "Set up the business profile so the hours match everywhere",
    ],
    scope: ["Website design and build", "Menu and order pages", "Contact details and map", "Business profile"],
    relatedServices: ["website-design", "seo"],
    takeaway: "A site customers can use on a phone, with cake orders arriving through one form.",
    outcomes: [
      { title: "One place to order", detail: "Cake orders arrive through the form instead of scattered messages." },
      { title: "Hours that match", detail: "The site and the business profile show the same opening hours." },
      { title: "Faster pages", detail: "The menu opens as a page, not a PDF download." },
    ],
    outcomesNote: "Sample outcomes for a fictional business. Replace them with what your client confirmed.",
  },
  {
    slug: "sample-booking-automation",
    published: "2026-02-01",
    client: "Sample Clinic",
    title: "Sample Clinic booking automation (sample)",
    location: "Your city · Clinic",
    category: "Booking automation",
    metaDescription:
      "Sample case study: a clinic's booking requests and reminders connected, so nothing is copied by hand. Replace it with your own project.",
    challenge:
      "Booking requests came in by phone, email and WhatsApp, and staff copied each one into the calendar by hand.",
    summary:
      "Booking requests from every channel now land in one calendar, with reminders sent automatically (sample).",
    approach: [
      "Mapped where booking requests came from and who handled them",
      "Built one booking form that writes straight to the calendar",
      "Added an automatic reminder before each visit",
    ],
    journey: [
      { title: "Request", detail: "A patient books through the form on the website." },
      { title: "Calendar", detail: "The booking lands in the shared calendar, with no copying." },
      { title: "Reminder", detail: "A reminder goes out the day before the visit." },
    ],
    stats: [
      { value: "3 → 1", label: "Booking channels into one calendar" },
      { value: "0", label: "Bookings copied by hand" },
      { value: "24h", label: "Reminder before each visit" },
    ],
    statsNote:
      "Illustrative figures for a fictional clinic. Replace them with results you measured, and say how and over what period.",
    relatedServices: ["automation"],
    takeaway: "Bookings from every channel land in one calendar, and reminders go out without anyone sending them.",
  },
];

/** The studies the site shows: everything not held back with `unpublished`. */
export const CASE_STUDIES: CaseStudy[] = ALL_CASE_STUDIES.filter((study) => !study.unpublished);

/**
 * Filters over the free-text `category` of each case study, for /case-studies
 * and /ar/case-studies. A study can sit in more than one. A filter with no
 * match is not shown. The Arabic labels are keyed by `id` in pagesAr.ts.
 */
export const CASE_STUDY_FILTERS: { id: string; label: string; match: RegExp }[] = [
  { id: "web", label: "Websites", match: /Website/ },
  { id: "seo", label: "SEO", match: /SEO|Search/ },
  { id: "automation", label: "Automation", match: /Automation/ },
];

export interface Step {
  no: string;
  title: string;
  body: string;
}

export const PROCESS: Step[] = [
  {
    no: "01",
    title: "Discover",
    body: "A free call about your business, what works and what does not.",
  },
  {
    no: "02",
    title: "Plan",
    body: "A written plan with the scope, the order of work and a fixed price.",
  },
  {
    no: "03",
    title: "Build",
    body: "Regular updates and a working preview you can click through.",
  },
  {
    no: "04",
    title: "Test",
    body: "Speed, phones, forms and links checked before anything goes live.",
  },
  {
    no: "05",
    title: "Launch & support",
    body: "Go live, a short handover, and help when you need it.",
  },
];

export const COMPARISON: { agency: string; bayt: string }[] = [
  { agency: "Long contracts", bayt: "Month-to-month" },
  { agency: "Prices on request", bayt: "Published starting prices" },
  { agency: "Hand-offs between teams", bayt: "One person from start to finish" },
];

export const PROMISE = {
  never: [
    "Work you do not need",
    "Pressure to sign a long contract",
    "Silence after the invoice",
  ],
  always: [
    "A straight answer, even when it is no",
    "A written quote before any work starts",
    "You own what I build: the code, the accounts and the data",
  ],
};

export const PACKAGES = [
  {
    name: "The Audit",
    price: "Free",
    note: "no obligation",
    pitch: "Start here",
    body: "A 60-minute review of your website, enquiries and tools. You leave with a short written plan.",
    cta: "Book a free audit",
    featured: true,
  },
  {
    name: STARTER.name,
    // Derived, so the card and the schema cannot disagree.
    price: aed(STARTER.price),
    note: "fixed price",
    pitch: "For a tight budget",
    body: "A one-page website at a fixed scope and a fixed price. Mobile-first, fast and yours outright.",
    cta: "Ask about the Starter",
    href: "/contact",
    featured: false,
  },
  {
    name: "The Build",
    // No figure of its own: each kind of build starts at its rate-card floor.
    price: "Rate card floors",
    note: "project-based",
    pitch: "A defined project",
    body: "A website or an automation, scoped and quoted up front. Each starts at its rate-card price.",
    cta: "See if we're a fit",
    featured: false,
  },
  {
    name: "The Partner",
    price: `from ${aed(PACKAGE_FLOORS.partner)}`,
    note: "per month",
    pitch: "Ongoing help",
    body: "Monthly SEO, updates and small fixes from one person. Month-to-month.",
    cta: "Get in touch",
    featured: false,
  },
];

export interface Client {
  name: string;
  sector: string;
  url: string;
  instagram?: string;
  facebook?: string;
}

// Add a client here only with their permission to be named.
export const CLIENTS: Client[] = [];

const fromPrice = (slug: string) => priceLabel(priceForSlug(slug)!);

export const FAQS: { q: string; a: string }[] = [
  // Cost leads, because it is the question everyone has. The figures come from
  // the rate card so this answer cannot drift from the pricing page.
  {
    q: "How much does it cost?",
    a: `Starting prices are published: SEO ${fromPrice("seo")}, websites ${fromPrice("website-design")} and automation ${fromPrice("automation")}. The Starter is a fixed ${aed(STARTER.price)} for a one-page site, and ${NONPROFIT.who.toLowerCase()} pay ${NONPROFIT.label}. The exact price comes in a written quote after a free call. Full rate card at /pricing.`,
  },
  {
    q: "Is the audit really free?",
    a: "Yes. 60 minutes, no obligation. You leave with a short written plan, whether you hire me or not.",
  },
  {
    q: "Do you sign long contracts?",
    a: "No. Ongoing work is month-to-month, and you can stop at any time.",
  },
  {
    q: "Do you work with small businesses?",
    a: "Yes. Most clients are small teams, and the Starter exists for tight budgets.",
  },
  {
    q: "Can you build a site in two languages?",
    a: "Yes. A site can run in English and Arabic, with each page written for its own readers.",
  },
  {
    q: "How quickly can you start?",
    a: "Usually within two weeks of the free audit.",
  },
];

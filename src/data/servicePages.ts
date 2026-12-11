import { Code2, Bot, Search, type LucideIcon } from "lucide-react";
import { NONPROFIT, RATE_CARD, STARTER, aed } from "./pricing";
import { SITE } from "../site.config";

/** A page's published floor, read from the rate card so copy and offer agree. */
const from = (slug: string): string => {
  const point = RATE_CARD.find((p) => p.pageSlug === slug);
  if (!point) throw new Error(`no published price for ${slug}`);
  return `from ${aed(point.from)}`;
};
const cap = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);

export interface ServiceBullet {
  title: string;
  body: string;
}

export interface ServiceFlow {
  /** Small label above the block heading. */
  label: string;
  /** The block heading. */
  title: string;
  /** One sentence of context under it. */
  note: string;
  /**
   * The four stages this particular service moves through. These are
   * descriptions of the work, not measurements.
   */
  stages: { name: string; detail: string }[];
}

export interface ServicePageData {
  slug: string;
  /** Last change to this page's copy (YYYY-MM-DD): its sitemap lastmod. Bump it with the copy. */
  updated: string;
  navLabel: string;
  icon: LucideIcon;
  /** <title> tag */
  metaTitle: string;
  /** meta description + og/twitter description */
  metaDescription: string;
  /** og:title / twitter:title */
  ogTitle: string;
  /** Service schema name for JSON-LD */
  jsonLdName: string;
  eyebrow: string;
  h1Lead: string;
  h1Accent: string;
  lede: string;
  /** Page-specific flow rendered under the header. */
  flow: ServiceFlow;
  bulletsHeading: string;
  bullets: ServiceBullet[];
  forWhoHeading: string;
  forWho: string[];
  /** Sibling services worth a link from this one, by slug. */
  related: string[];
  /**
   * Optional "which one do I need?" block. Each option links to a service
   * page by slug; the option matching this page is marked "this page".
   */
  compare?: {
    heading: string;
    intro: string;
    options: { slug: string; label: string; when: string }[];
    footnote: string;
  };
  /**
   * The client whose case study renders as proof on this page. Must match a
   * `CASE_STUDIES` entry exactly.
   *
   * It is a plain `string` because the type-level alternatives cost more than
   * they are worth: a `: CaseStudy[]` annotation widens `client` to `string`,
   * `satisfies` alone does not stop that widening, and `as const` turns the
   * array into a tuple whose members no longer share the optional `scope` and
   * `stats` fields that `ServicePage` reads. So the join is asserted in
   * `npm run check:pricing` instead, which is where the other silent data joins
   * are checked.
   */
  caseStudyClient?: string;
  /**
   * A client whose documented *outcomes* (not just scope) are evidence for
   * this page, shown as a "Client result" panel under the header. Separate
   * from `caseStudyClient` so a page can feature one outcome and link to a
   * second example with a different scope.
   * Same join rule, checked in `npm run check:pricing`.
   */
  resultStudyClient?: string;
  /**
   * A direct answer to the question a buyer is really asking on this page,
   * placed before the detail. Every row is a fact the page already states
   * elsewhere (scope, price, timing, next step), gathered in one place so a
   * person scanning, or a system summarising, gets it without assembling it.
   * No row may introduce a claim the rest of the site does not make.
   */
  glance?: {
    question: string;
    answer: string;
    rows: { label: string; value: string }[];
  };
  /** Service-specific FAQs (rendered on the page + FAQPage JSON-LD). */
  faqs: { q: string; a: string }[];
}

/** The same three-way choice, shown on every service page. */
const COMPARE: ServicePageData["compare"] = {
  heading: "Website, SEO or automation: where to start?",
  intro: "Most people need one of these first, not all three.",
  options: [
    { slug: "website-design", label: "Websites", when: "You have no site, or the one you have brings in no enquiries." },
    { slug: "seo", label: "SEO", when: "Your site works, but people searching for what you do cannot find it." },
    { slug: "automation", label: "Automation", when: "Enquiries come in, but the follow-up eats hours of copy and paste." },
  ],
  footnote: "Start with one. Add the next when the first one pays for itself.",
};

export const SERVICE_PAGES: ServicePageData[] = [
  {
    slug: "website-design",
    updated: "2026-12-11",
    caseStudyClient: "Example Bakery",
    related: ["seo", "automation"],
    compare: COMPARE,
    navLabel: "Websites",
    icon: Code2,
    metaTitle: `Website Design - ${SITE.name}`,
    metaDescription: `Fast, mobile-first websites for small businesses, ${from("website-design")}. A fixed quote up front, and you own the site and the code.`,
    ogTitle: "Website Design",
    jsonLdName: "Website Design and Development",
    eyebrow: "Websites",
    h1Lead: "Websites that",
    h1Accent: "bring in enquiries",
    lede: "I design and build fast, simple websites for small businesses. Every page has one job: help the right visitor get in touch.",
    flow: {
      label: "How a visitor moves",
      title: "From first visit to an enquiry.",
      note: "Each stage is a place a visitor can leave, so each one is built and tested.",
      stages: [
        { name: "Load", detail: "Light and mobile-first, so the page works before anyone gives up." },
        { name: "Understand", detail: "What you offer and what it costs, easy to find." },
        { name: "Trust", detail: "Your real work and clear terms, not stock claims." },
        { name: "Enquire", detail: "One clear next step: a form or WhatsApp." },
      ],
    },
    bulletsHeading: "What you get",
    bullets: [
      { title: "Built for phones first", body: "Most visitors arrive on a phone, so the design starts there." },
      { title: "Clear service pages", body: "One page per service, with scope, price and a way to get in touch." },
      { title: "Ready for search", body: "Clean titles, fast pages and structured data from day one." },
      { title: "Yours to keep", body: "The site, the code and the accounts are in your name." },
    ],
    forWhoHeading: "Who this is for",
    forWho: [
      "Businesses with no website yet",
      "Owners whose current site brings in nothing",
      "Anyone launching a new service",
      "People locked out of their own site",
    ],
    glance: {
      question: "What does a website project include?",
      answer:
        "Design, build and copy for the pages you need, with a contact form and WhatsApp wired in. You own everything from day one.",
      rows: [
        { label: "Who it's for", value: "Small businesses that need a site that brings in enquiries." },
        { label: "What you get", value: "Mobile-first design and build, service pages, search-ready structure and a working contact form." },
        { label: "Starting price", value: `${cap(from("website-design"))}. ${STARTER.name} is a one-page site at a fixed ${aed(STARTER.price)}. ${NONPROFIT.label} for registered charities.` },
        { label: "Next step", value: "A free call, then a written fixed-price quote." },
      ],
    },
    faqs: [
      {
        q: "How much does a website cost?",
        a: `${STARTER.name}, a one-page site, is a fixed ${aed(STARTER.price)}. Bigger sites start ${from("website-design")} and are quoted on scope. You get a fixed quote before work starts.`,
      },
      {
        q: "Will I own the site?",
        a: "Yes. The site, the code and the accounts are set up in your name.",
      },
      {
        q: "Can you rebuild my current site?",
        a: "Yes. I keep what works, rebuild what does not, and redirect old pages so links keep working.",
      },
      {
        q: "How long does it take?",
        a: "It depends on the number of pages. The quote states a delivery date before work starts.",
      },
    ],
  },
  {
    slug: "seo",
    updated: "2026-12-11",
    related: ["website-design", "automation"],
    compare: COMPARE,
    navLabel: "SEO",
    icon: Search,
    metaTitle: `SEO for Small Businesses - ${SITE.name}`,
    metaDescription: `Technical and local SEO for small businesses, ${from("seo")} a month. An audit, priority fixes and a plain monthly report.`,
    ogTitle: "SEO for Small Businesses",
    jsonLdName: "Search Engine Optimisation (SEO)",
    eyebrow: "SEO",
    h1Lead: "Get found by people",
    h1Accent: "searching for you",
    lede: "I fix what stops search engines from understanding your site, then improve the pages that should bring in work.",
    flow: {
      label: "A month of SEO",
      title: "From audit to report.",
      note: "The same loop every month, so progress is easy to check.",
      stages: [
        { name: "Audit", detail: "Find what blocks crawling, speed or understanding." },
        { name: "Fix", detail: "Correct the issues that matter most, first." },
        { name: "Improve", detail: "Sharpen titles, pages and local listings." },
        { name: "Report", detail: "Clicks, rankings and enquiries, in plain words." },
      ],
    },
    bulletsHeading: "What the work covers",
    bullets: [
      { title: "Technical fixes", body: "Crawling, speed, mobile issues and broken links." },
      { title: "Local search", body: "Your business profile and listings, accurate and consistent." },
      { title: "Better pages", body: "Clear titles, headings and answers on the pages that matter." },
      { title: "Plain reporting", body: "A short monthly report: what changed and what comes next." },
    ],
    forWhoHeading: "Who this is for",
    forWho: [
      "Businesses with a site nobody finds",
      "Local services that depend on map searches",
      "Owners who want to see what their SEO spend does",
      "Sites that dropped in search after a redesign",
    ],
    glance: {
      question: "What does monthly SEO include?",
      answer:
        "An audit, the fixes that matter most, steady page improvements and a monthly report. Nobody can promise a first-place ranking, so I don't.",
      rows: [
        { label: "Who it's for", value: "Small businesses that need more people to find them in search." },
        { label: "What you get", value: "Technical fixes, local listings, page improvements and a monthly report." },
        { label: "Starting price", value: `${cap(from("seo"))} a month. ${NONPROFIT.label} for registered charities.` },
        { label: "Next step", value: "A free call to look at your site, then a written quote." },
      ],
    },
    faqs: [
      {
        q: "How long does SEO take to work?",
        a: "Technical fixes can show within weeks. Steady gains usually take a few months.",
      },
      {
        q: "Can you guarantee first place on Google?",
        a: "No. Nobody can. I fix what holds your site back and report honestly on the results.",
      },
      {
        q: "How much does SEO cost?",
        a: `SEO starts ${from("seo")} a month. The quote depends on the size of the site.`,
      },
      {
        q: "Do I need a new website first?",
        a: "Usually not. Most sites can be fixed. If a rebuild is the better option, I will say so.",
      },
    ],
  },
  {
    slug: "automation",
    updated: "2026-12-11",
    caseStudyClient: "Sample Clinic",
    related: ["website-design", "seo"],
    compare: COMPARE,
    navLabel: "Automation",
    icon: Bot,
    metaTitle: `Business Automation - ${SITE.name}`,
    metaDescription: `Automation for small businesses, ${from("automation")}: forms, bookings and follow-ups that move between your tools without copy and paste.`,
    ogTitle: "Business Automation",
    jsonLdName: "Business Workflow Automation",
    eyebrow: "Automation",
    h1Lead: "Less copy and paste,",
    h1Accent: "faster replies",
    lede: "I connect your forms, inbox, calendar and spreadsheets so routine steps run on their own, and a person steps in only when needed.",
    flow: {
      label: "Where automation sits",
      title: "From trigger to hand-off.",
      note: "Automate a step only when it repeats and the rules are clear.",
      stages: [
        { name: "Trigger", detail: "A form, an email or a booking starts the workflow." },
        { name: "Read", detail: "The details that matter are pulled out." },
        { name: "Decide", detail: "Your rules pick the next step. Odd cases go to a person." },
        { name: "Hand off", detail: "The result lands in your inbox, sheet or CRM." },
      ],
    },
    bulletsHeading: "What can be automated",
    bullets: [
      { title: "Enquiry follow-up", body: "Every enquiry gets a quick reply and lands in one list." },
      { title: "Bookings and reminders", body: "Bookings go to your calendar and reminders send themselves." },
      { title: "Data between tools", body: "Forms, sheets, invoices and CRM stay in step without retyping." },
      { title: "Clear limits", body: "Automation where it saves time, a person where judgement is needed." },
    ],
    forWhoHeading: "Who this is for",
    forWho: [
      "Owners buried in routine admin",
      "Teams that lose leads to slow replies",
      "Businesses that type the same data twice",
      "Anyone curious about AI but unsure where it helps",
    ],
    glance: {
      question: "What does an automation project include?",
      answer:
        "A map of your current steps, the automation built on the tools you already use, a hand-off to a person for odd cases, and a short guide for your team.",
      rows: [
        { label: "Who it's for", value: "Small teams losing hours to repeated admin or slow replies." },
        { label: "What you get", value: "The workflow mapped, built, tested and documented." },
        { label: "Starting price", value: `${cap(from("automation"))} per project. ${NONPROFIT.label} for registered charities.` },
        { label: "Next step", value: "A free call to find the one step worth automating first." },
      ],
    },
    faqs: [
      {
        q: "Is automation worth it for a small business?",
        a: "When a step repeats every day, usually yes. If it does not, I will say so.",
      },
      {
        q: "Will it replace my team?",
        a: "No. It handles the routine steps so people can do the work that needs them.",
      },
      {
        q: "Is my data safe?",
        a: "Your data stays in tools you control, and you get a plain list of what goes where.",
      },
      {
        q: "How much does automation cost?",
        a: `Projects start ${from("automation")}. You get a fixed quote after a free call.`,
      },
    ],
  },
];

export function getServicePage(slug: string): ServicePageData | undefined {
  return SERVICE_PAGES.find((p) => p.slug === slug);
}

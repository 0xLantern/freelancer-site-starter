import { STARTER, aed } from "./pricing";
import { SITE } from "../site.config";

// Insights (blog) content. Posts are authored as typed content blocks so they
// render cleanly in the prerendered HTML with zero markdown dependency.
export type Block =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "quote"; text: string };

export interface InsightPost {
  slug: string;
  title: string;
  /** Meta description + card excerpt. */
  description: string;
  /** ISO date, YYYY-MM-DD. */
  date: string;
  /**
   * ISO date of a meaningful revision — new facts, corrected figures, a
   * rewritten section. Absent unless that happened: `dateModified` equal to
   * `datePublished` on every post tells a reader and a crawler nothing, and
   * bumping it for a typo is the kind of freshness signal that earns distrust.
   */
  updated?: string;
  author: string;
  readingMinutes: number;
  body: Block[];
  /** Service-page slugs to cross-link from this post (internal linking). */
  relatedServices?: string[];
  /**
   * Primary sources for the checkable third-party facts in the post — the
   * vendor's own documentation or pricing page, never a blog summarising it.
   *
   * Only posts that assert something a reader could verify carry these. A post
   * whose content is my own judgement says so in the prose instead; inventing a
   * citation for an opinion is worse than having none.
   */
  sources?: { label: string; url: string; note?: string }[];
  /**
   * Slug of a case study where the post's advice was actually applied for a
   * client. Rendered as a "Worked example" link, so the post points at evidence
   * rather than only restating the method.
   */
  caseStudy?: string;
  /** Show the fixed-price website as the next step for a Starter buyer guide. */
  starterAction?: boolean;
}

export const INSIGHTS: InsightPost[] = [
  {
    slug: "how-to-brief-a-freelancer",
    title: "How to brief a freelancer (sample)",
    description: "A short checklist for a project brief a freelancer can quote from. This is a sample post: replace it with your own.",
    date: "2026-01-15",
    author: SITE.name,
    readingMinutes: 2,
    caseStudy: "sample-website-redesign",
    relatedServices: ["website-design", "automation"],
    body: [
      { type: "p", text: "A clear brief gets a clear quote. It does not need to be long: one page that answers the questions below is enough for most small projects." },
      { type: "h2", text: "What to put in the brief" },
      { type: "ul", items: ["What the business does and who it serves, in one sentence.", "The one thing the project must achieve, such as more enquiries or fewer manual steps.", "What already exists: domain, website, accounts and content.", "The deadline, and who gives feedback and approves the work."] },
      { type: "h2", text: "What to leave out" },
      { type: "p", text: "Skip the long wish list of features. Name the first version that would be useful and keep the rest for later. Quotes are easier to compare on a small, clear scope." },
      { type: "quote", text: "A good brief answers the questions a freelancer would ask on the first call." },
    ],
  },
  {
    slug: "what-a-website-needs",
    title: "What a small business website needs (sample)",
    description: "The few things a small business website needs before launch. This is a sample post: replace it with your own.",
    date: "2026-02-01",
    author: SITE.name,
    readingMinutes: 2,
    starterAction: true,
    relatedServices: ["website-design", "seo"],
    sources: [{ label: "Pricing", url: "/pricing", note: "The current rate card." }],
    body: [
      { type: "p", text: "Most small businesses do not need a large website. They need a page that says what they do, shows some proof and makes it easy to get in touch." },
      { type: "h2", text: "The short list" },
      { type: "ul", items: ["A headline that says what you do and who it is for.", "Two or three examples of your work, with permission to show them.", "One clear way to get in touch, such as a form or a WhatsApp button.", "A page title and description written for search."] },
      { type: "h2", text: "When one page is enough" },
      { type: "p", text: `If you have one main offer, one page can cover it. The Starter is one page for a fixed ${aed(STARTER.price)}. Add pages when each service needs its own explanation.` },
    ],
  },
];

export { INSIGHT_SLUGS_AR } from "./insightSlugsAr";

export function getInsight(slug: string): InsightPost | undefined {
  return INSIGHTS.find((p) => p.slug === slug);
}

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** Deterministic date format (no locale, so SSR and client always match). */
export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

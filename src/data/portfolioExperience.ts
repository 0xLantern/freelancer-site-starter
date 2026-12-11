import { CASE_STUDIES } from "./content";
import { priceForSlug, priceLabel } from "./pricing";

/** The case studies the home page and the service paths point at. */
export const SELECTED_WORK = [
  "sample-website-redesign",
  "sample-booking-automation",
].map((slug) => {
  const study = CASE_STUDIES.find((item) => item.slug === slug);
  if (!study) throw new Error(`Selected work has no case study: ${slug}`);
  return study;
});

const startingAt = (slug: string) => {
  const price = priceForSlug(slug);
  if (!price) throw new Error(`Service path has no published price: ${slug}`);
  return priceLabel(price);
};

/** One path per service, framed as the problem a visitor arrives with. */
export const SERVICE_PATHS = [
  {
    id: "websites",
    question: "My website does not bring in enquiries.",
    title: "Websites",
    body: "A clear site that shows what you do, works on a phone and makes it easy to get in touch.",
    includes: "Design, build, contact form and WhatsApp button",
    price: `Websites ${startingAt("website-design")}`,
    priceHref: "/pricing",
    links: [{ label: "Website design", href: "/website-design" }],
    proof: SELECTED_WORK[0]!,
  },
  {
    id: "search",
    question: "People cannot find us on Google.",
    title: "SEO",
    body: "Fix what stops search engines reading your site, then build pages around what people search for.",
    includes: "Technical fixes, service pages and a monthly report",
    price: `SEO ${startingAt("seo")}`,
    priceHref: "/pricing",
    links: [{ label: "SEO", href: "/seo" }],
    proof: SELECTED_WORK[0]!,
  },
  {
    id: "automation",
    question: "We lose hours to the same admin every week.",
    title: "Automation",
    body: "Connect your forms, bookings and messages so enquiries are answered and tracked without copy and paste.",
    includes: "Forms, booking tools, CRM and WhatsApp",
    price: `Automation ${startingAt("automation")}`,
    priceHref: "/pricing",
    links: [{ label: "Automation", href: "/automation" }],
    proof: SELECTED_WORK[1]!,
  },
];

/** Interactive demos, each with an id the demo page can anchor to. None ship with the starter. */
export const LAB_STARTS: { id: string; title: string; description: string; service: string }[] = [];

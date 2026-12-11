/**
 * Who you are and how people reach you. Edit this file first: the nav, footer,
 * contact form, WhatsApp links, canonical URLs and structured data all read it.
 *
 * The placeholders use reserved values (example.com, a 555-01xx number) so
 * nothing here points at a real person until you change it.
 */
export const SITE = {
  /** Your domain, without https://. Canonical URLs and the sitemap use it. */
  host: "www.example.com",
  name: "Your Name",
  handle: "@yourhandle",
  /** One factual line under your name. */
  tagline: "Freelance developer · Digital marketing",
  taglineAr: "مطوّر مستقل · تسويق رقمي",
  location: "Your City",
  /** IANA time zone for the footer clock, e.g. "Europe/London". */
  timezone: "UTC",
  locationAr: "مدينتك",
  email: "hello@example.com",
  /** WhatsApp number in international format, digits only. */
  whatsapp: "15555550100",
  whatsappDisplay: "+1 555-555-0100",
  /** A booking link (Cal.com, Calendly, zcal), or "" to hide the button. */
  calendar: "",
  /** Your form ID from formspree.io. The contact form posts there. */
  formspreeId: "your-form-id",
  /** Only accounts that exist. Delete a line to hide it. */
  linkedin: "https://www.linkedin.com/in/yourhandle",
  instagram: "https://www.instagram.com/yourhandle",
  /** Google Analytics 4 measurement ID ("G-..."), or "" for none. Loads after cookie consent. */
  gaId: "",
  /** Microsoft Clarity project ID, or "" for none. Loads after cookie consent. */
  clarityId: "",
  /** Shows a check mark beside your name. */
  verified: false,
} as const;

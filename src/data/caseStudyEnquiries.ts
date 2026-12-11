type CaseStudyEnquiry = { action: string; service: string };

const ENQUIRIES: Record<string, CaseStudyEnquiry> = {
  "sample-website-redesign": {
    action: "Discuss a website for your business",
    service: "Websites",
  },
  "sample-booking-automation": {
    action: "Discuss automating your bookings",
    service: "Automation",
  },
};

export function getCaseStudyEnquiry(slug: string | null): CaseStudyEnquiry | undefined {
  if (slug && Object.hasOwn(ENQUIRIES, slug)) return ENQUIRIES[slug];
}

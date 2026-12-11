/**
 * Trust / social-proof signals — single source of truth.
 *
 * Everything here is OFF until `enabled: true` and real values are filled in.
 * Do NOT publish invented numbers or a fake rating — Google penalises
 * self-serving review markup, and false claims erode the exact trust we want.
 *
 * To go live:
 *   1. Fill the real values below (see "HOW TO GET" notes).
 *   2. Set `enabled: true`.
 *   3. Deploy. The <GoogleRating /> badge then renders on the home page and in
 *      the contact section.
 *   4. Do NOT add `aggregateRating` or `Review` markup for these reviews.
 *      Google makes an Organization ineligible for star results on reviews
 *      it shows about itself, and forbids copying ratings from another site:
 *      https://developers.google.com/search/docs/appearance/structured-data/review-snippet
 *      The visible badge linking to Google is the whole feature.
 */
export interface TrustConfig {
  enabled: boolean;
  /** e.g. 40 — businesses helped. Count real, nameable clients. */
  clientCount: number | null;
  /** The year you started working independently. Nothing shows it by default. */
  since: number;
  /** Real Google Business Profile rating, or null to hide. */
  google: {
    rating: number; // e.g. 4.9  (HOW TO GET: your Google Business Profile)
    reviewCount: number; // e.g. 27
    url: string; // public reviews link
  } | null;
  /** Client logo files placed in /public/brand/clients/, used with the client's permission. */
  logos: { name: string; src: string }[];
}

export const TRUST: TrustConfig = {
  enabled: false,
  clientCount: null,
  since: 2020,
  google: null,
  logos: [],
};

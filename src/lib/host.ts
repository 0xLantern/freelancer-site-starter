import { SITE } from "../site.config";

/** The site's address. Canonical URLs are built from this. */
export const SITE_HOST = SITE.host;
export const SITE_ORIGIN = `https://${SITE_HOST}`;

/** Normalise a pathname to a bare slug (no leading/trailing slashes). */
export function pathToSlug(path: string): string {
  return path.replace(/^\/+|\/+$/g, "");
}

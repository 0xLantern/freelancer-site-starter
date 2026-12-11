import { SITE } from "../site.config";

/** How to reach you. Set the values in site.config.ts. */
export const CONTACT = {
  whatsapp: SITE.whatsapp,
  whatsappDisplay: SITE.whatsappDisplay,
  email: SITE.email,
  location: SITE.location,
  calendar: SITE.calendar,
  formspreeId: SITE.formspreeId,
};

/** A wa.me link that opens WhatsApp with `text` already typed. */
export function whatsappHref(text: string): string {
  return `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`;
}

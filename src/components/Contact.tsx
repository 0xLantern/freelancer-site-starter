import { useEffect, useState } from "react";
import { useEnquiry } from "../lib/useEnquiry";
import { ArrowUpRight, CalendarCheck, Check, Mail, MapPin, MessageCircle } from "lucide-react";
import { CONTACT, AUDIT_STEPS, AUDIT_DELIVERABLES } from "../data/content";
import { getServicePage } from "../data/servicePages";
import { getCaseStudyEnquiry } from "../data/caseStudyEnquiries";
import { whatsappHref } from "../data/contact";
import { enquiryLandingFields } from "../lib/attribution";
import { SITE } from "../site.config";
import GoogleRating from "./GoogleRating";
import { CONTACT_AR } from "../data/pagesAr";

export default function Contact({ compact = false, locale = "en" }: { compact?: boolean; locale?: "en" | "ar" } = {}) {
  const ar = locale === "ar";
  const [source, setSource] = useState({
    page: "/contact",
    referrer: "",
    landingPage: "",
    landingSource: "",
    service: "",
    caseStudy: "",
  });
  const state = useEnquiry(source.caseStudy ? "case_study" : "audit");

  // Capture where the lead came from, so every enquiry is attributable.
  useEffect(() => {
    // `referrer` is usually this site's previous page, since every page is a
    // full load. The landing page and its source are the first page of the
    // visit and where that came from, which is what the enquiry needs.
    const params = new URLSearchParams(window.location.search);
    const caseSlug = params.get("case");
    const caseEnquiry = getCaseStudyEnquiry(caseSlug);
    const serviceSlug = params.get("service");
    const service = serviceSlug ? getServicePage(serviceSlug) : undefined;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-shot client-only init; intentional SSR-safe pattern
    setSource({
      page: window.location.pathname,
      referrer: document.referrer || "direct",
      ...enquiryLandingFields(),
      service: caseEnquiry?.service ?? service?.navLabel ?? "",
      caseStudy: caseEnquiry ? caseSlug ?? "" : "",
    });
  }, []);

  const casePath = source.caseStudy ? `/case-studies/${source.caseStudy}` : "";
  const caseWhatsApp = casePath
    ? whatsappHref(
        ar
          ? `${CONTACT_AR.waDiscuss(source.service)}\n\n${CONTACT_AR.waCaseStudy}${casePath}`
          : `Hi, I'd like to discuss ${source.service}.\n\nCase study: ${casePath}`,
      )
    : null;
  const whatsappMessage = [
    ar
      ? casePath ? CONTACT_AR.waCase : CONTACT_AR.waAudit
      : casePath ? "Hi, I sent you a project enquiry through your website." : "Hi, I sent you a request through your website.",
    source.service ? `${ar ? CONTACT_AR.waService : "Service: "}${source.service}` : "",
    casePath ? `${ar ? CONTACT_AR.waCaseStudy : "Case study: "}${casePath}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  // Keep inputs readable and comfortably touchable at every viewport size.
  const field = `w-full rounded-xl border border-cream/10 bg-ink-deep/50 px-4 text-base text-cream placeholder:text-muted-dark transition-colors focus:border-gold/50 focus:outline-none focus:ring-1 focus:ring-gold/40 py-3`;

  return (
    <section id="contact" className={compact ? "scroll-mt-24" : "scroll-mt-24 py-20 sm:py-28"}>
      <div className="container-bl">
        <div className={`glass border-glow grid overflow-hidden rounded-3xl lg:grid-cols-2 ${compact ? "gap-4 p-4 board:grid-cols-[1.1fr_0.9fr] lg:gap-6" : "gap-10 p-7 sm:p-10 lg:gap-14"}`}>
          {/* Left: pitch + contacts */}
          <div>
            <span className="eyebrow">
              <span className="h-px w-6 bg-gold/60" aria-hidden />
              {casePath ? source.service : ar ? CONTACT_AR.eyebrow : "Free Business Systems Audit"}
            </span>
            <h2 className={compact ? "mt-2 board:mt-1.5 text-2xl board:text-xl" : "mt-4 text-3xl sm:text-4xl"}>
              {casePath
                ? ar ? CONTACT_AR.caseTitle : "Tell me about your project."
                : ar
                  ? <>{CONTACT_AR.titleLead}{" "}<span className="text-gradient-gold">{CONTACT_AR.titleAccent}</span></>
                  : <>Just curious what{" "}<span className="text-gradient-gold">I'd say?</span></>}
            </h2>
            <p className={compact ? "mt-2 board:mt-1.5 max-w-md text-sm text-muted board:text-[0.83rem] board:leading-[1.45]" : "mt-4 max-w-md text-muted"}>
              {casePath
                ? ar ? CONTACT_AR.caseLede : "Tell me what you need and I’ll reply on WhatsApp to discuss the scope and next step."
                : ar ? CONTACT_AR.lede : "60 minutes, zero pressure. You walk away with a clear map of your systems and three quick wins you can use right away."}
            </p>

            {!casePath && (
              <>
                <p className={`font-display text-xs font-extrabold uppercase tracking-[0.16em] text-accent-deep board:text-[0.68rem] ${compact ? "mt-4 board:mt-2.5" : "mt-8"}`}>{ar ? CONTACT_AR.nextHeading : "What happens next"}</p>
                <ol className={compact ? "mt-2 board:mt-1.5 grid gap-1 board:gap-0.5 sm:grid-cols-2 board:grid-cols-1" : "mt-3 space-y-4"}>
                  {(ar ? CONTACT_AR.steps : AUDIT_STEPS).map((s, i) => (
                    <li key={s} className="flex gap-3 text-sm text-cream-dim board:text-[0.8rem] board:leading-[1.35]">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-bold text-accent-ink">
                        {i + 1}
                      </span>
                      {s}
                    </li>
                  ))}
                </ol>

                <div className={`rounded-2xl border border-cream/10 bg-ink-deep/40 ${compact ? "mt-3 board:mt-2 p-3 board:p-2.5" : "mt-6 p-4"}`}>
                  <p className="font-display text-xs board:text-[0.68rem] font-extrabold uppercase tracking-[0.16em] text-accent-deep">{ar ? CONTACT_AR.walkAway : "You walk away with"}</p>
                  <ul className={compact ? "mt-2 board:mt-1.5 grid gap-1 board:gap-0.5 sm:grid-cols-2 board:grid-cols-1" : "mt-2.5 space-y-1.5"}>
                    {(ar ? CONTACT_AR.deliverables : AUDIT_DELIVERABLES).map((d) => (
                      <li key={d} className="flex items-start gap-2 text-sm text-cream-dim board:text-[0.8rem] board:leading-[1.35]">
                        <Check size={14} className="mt-0.5 shrink-0 text-gold" />
                        {d}
                      </li>
                    ))}
                  </ul>
                </div>

                {CONTACT.calendar && (
                  <a
                    href={CONTACT.calendar}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-2.5 rounded-full border border-gold/30 bg-gold/10 px-5 py-3 text-sm font-semibold text-gold transition-colors hover:bg-gold/15 board:py-2 board:text-[0.8rem] ${compact ? "mt-4 board:mt-2.5" : "mt-8"}`}
                  >
                    <CalendarCheck size={17} />
                    {ar ? CONTACT_AR.bookInstantly : "Prefer to pick a time? Book instantly"}
                  </a>
                )}
              </>
            )}

            <div className={`text-sm ${compact ? "mt-3 board:mt-2 flex flex-wrap gap-x-5 gap-y-0" : "mt-8 flex flex-col gap-1"}`}>
              <a
                href={caseWhatsApp ?? `https://wa.me/${CONTACT.whatsapp}`}
                target="_blank"
                rel="noopener"
                className="inline-flex items-center gap-2.5 py-1 text-cream transition-colors hover:text-gold"
              >
                <MessageCircle size={16} className="text-gold" />
                <span dir="ltr">{CONTACT.whatsappDisplay}</span>
              </a>
              <a
                href={`mailto:${CONTACT.email}`}
                className="inline-flex items-center gap-2.5 py-1 text-cream transition-colors hover:text-gold"
              >
                <Mail size={16} className="text-gold" />
                <span dir="ltr">{CONTACT.email}</span>
              </a>
              <span className="inline-flex items-center gap-2.5 py-1 text-muted">
                <MapPin size={16} className="text-gold" />
                {ar ? CONTACT_AR.location : CONTACT.location}
              </span>
            </div>

            <GoogleRating className={compact ? "mt-4 board:mt-2.5" : "mt-8"} />
          </div>

          {/* Right: form, or success state */}
          {state.succeeded ? (
            <div role="status" aria-live="polite" className="flex flex-col justify-center rounded-2xl bg-ink-deep/40 p-8 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent-soft text-accent-deep">
                <CalendarCheck size={24} />
              </div>
              <h3 className="mt-5 font-display text-2xl text-cream">
                {ar ? CONTACT_AR.successTitle : "Got it, thank you."}
              </h3>
              <p className="mt-3 text-muted">
                {casePath
                  ? ar ? CONTACT_AR.successCase : "Your project enquiry is in. I’ll reply on WhatsApp to discuss the next step."
                  : ar ? CONTACT_AR.successAudit : "Your request is in. I'll reply within one working day. Want to skip ahead?"}
              </p>
              <a
                href={whatsappHref(whatsappMessage)}
                target="_blank"
                rel="noopener"
                className="mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-navy px-7 py-3.5 text-sm font-bold text-fg-onSolid transition duration-300 hover:bg-navy-hover"
              >
                <MessageCircle size={17} />
                {ar ? CONTACT_AR.continueWhatsApp : "Continue on WhatsApp now"}
              </a>
            </div>
          ) : (
            <form
              action={`https://formspree.io/f/${CONTACT.formspreeId}`}
              method="POST"
              onSubmit={state.submit}
              onFocusCapture={state.start}
              onInvalidCapture={state.invalid}
              data-clarity-mask="true"
              className={compact ? "flex flex-col gap-2.5 board:gap-2" : "flex flex-col gap-4"}
            >
              <input type="hidden" name="_subject" value={`New enquiry from ${SITE.host}`} />
              {/* Lead attribution: which page + referrer the enquiry came from */}
              <input type="hidden" name="page" value={source.page} />
              <input type="hidden" name="referrer" value={source.referrer} />
              <input type="hidden" name="landing_page" value={source.landingPage} />
              <input type="hidden" name="source" value={source.landingSource} />
              <input type="hidden" name="case_study" value={source.caseStudy} />
              {source.service && (
                <p className="text-sm text-fg-soft">
                  {ar ? (casePath ? CONTACT_AR.topicCase : CONTACT_AR.topicAudit) : casePath ? "Project enquiry " : "Audit topic "}<strong className="text-fg">{source.service}</strong>
                  <input type="hidden" name="service" value={source.service} />
                </p>
              )}
              {/* Honeypot: bots fill this; Formspree drops the submission. Hidden from humans + a11y tree. */}
              <input
                type="text"
                name="_gotcha"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }}
              />
              <div>
                <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-muted">
                  {ar ? CONTACT_AR.name : "Your name"}
                </label>
                <input
                  id="name"
                  name="name"
                  required

                  className={field}
                  placeholder={ar ? CONTACT_AR.namePh : "Jane Doe"}
                />
              </div>
              <div>
                <label htmlFor="business" className="mb-1.5 block text-sm font-medium text-muted">
                  {ar ? CONTACT_AR.business : "Your business and what you do"} <span className="text-muted-dark">{ar ? CONTACT_AR.optional : "(optional)"}</span>
                </label>
                <input
                  id="business"
                  name="business"

                  className={field}
                  placeholder={ar ? CONTACT_AR.businessPh : "Acme Translation, Arabic/English legal docs"}
                />
              </div>
              <div>
                <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-muted">
                  {ar ? CONTACT_AR.email : "Your email"} <span className="text-muted-dark">{ar ? CONTACT_AR.optional : "(optional)"}</span>
                </label>
                {/* Named `email` on purpose: Formspree uses a field with that
                    name as the notification's Reply-To, so a reply from the
                    inbox goes straight back to the sender. Optional, because
                    the promised reply channel is still WhatsApp. */}
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"

                  className={field}
                  dir="ltr"
                  placeholder="you@yourbusiness.com"
                />
              </div>
              <div>
                <label htmlFor="phone" className="mb-1.5 block text-sm font-medium text-muted">
                  {ar ? CONTACT_AR.phone : "WhatsApp or phone"}
                </label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  required

                  className={field}
                  dir="ltr"
                  placeholder="+1 555 555 0100"
                />
              </div>
              <div>
                <label htmlFor="message" className="mb-1.5 block text-sm font-medium text-muted">
                  {ar ? CONTACT_AR.message : "What would you like to build or improve?"} <span className="text-muted-dark">{ar ? CONTACT_AR.optional : "(optional)"}</span>
                </label>
                <p id="audit-message-hint" className="mb-2 text-xs text-muted">{ar ? CONTACT_AR.hint : "Share the business goal, the tools you need to connect and any target launch date."}</p>
                <textarea
                  id="message"
                  name="message"
                  rows={3}
                  aria-describedby="audit-message-hint"
                  className={`${field} resize-none`}
                  placeholder={
                    ar
                      ? casePath ? CONTACT_AR.messagePhCase : CONTACT_AR.messagePhAudit
                      : casePath ? "We need our enquiries, sales or operations in one system…" : "We want website enquiries in our CRM before our next campaign…"
                  }
                />
              </div>
              {state.error && (
                <p role="alert" className="text-sm text-gold">
                  {ar ? CONTACT_AR.error : <>{state.error} You can also use the WhatsApp or email links.</>}
                </p>
              )}
              <button
                type="submit"
                disabled={state.submitting}
                className="group mt-1 inline-flex items-center justify-center gap-2 rounded-full bg-navy px-7 py-3.5 text-sm font-bold text-fg-onSolid shadow-solid transition duration-300 hover:bg-navy-hover disabled:cursor-not-allowed disabled:opacity-60"
              >
                {state.submitting
                  ? ar ? CONTACT_AR.sending : "Sending…"
                  : ar
                    ? casePath ? CONTACT_AR.submitCase : CONTACT_AR.submitAudit
                    : casePath ? "Send project enquiry" : "Book my free systems audit"}
                {!state.submitting && <ArrowUpRight size={17} strokeWidth={2.5} className="rtl-flip" />}
              </button>
              <p className="text-center text-xs text-muted-dark">
                {ar ? CONTACT_AR.replyNote : "I'll reply on WhatsApp within a few hours. No spam, ever."}
              </p>
              <p className="text-center text-xs text-muted-dark">{ar ? CONTACT_AR.privacyNote : "Your details are used to reply and follow up."} <a href="/privacy" className="inline-flex min-h-11 items-center font-semibold text-gold underline underline-offset-4">{ar ? CONTACT_AR.privacyLink : "Privacy policy"}</a></p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

import { ArrowUpRight, Check } from "lucide-react";
import { AUDIT_DELIVERABLES } from "../../data/content";
import { CLOSE_AR } from "../../data/homeAr";
import { SHELL_SOCIALS } from "../../data/shell";
import "../../styles/motion.css";
import "../../styles/home.css";
import Label from "./Label";
import { SITE } from "../../site.config";

const CLOCKS = [
  { city: SITE.location, tz: SITE.timezone },
  { city: "London", tz: "Europe/London" },
  { city: "New York", tz: "America/New_York" },
];

/** The gold diamond that ends a display heading (in place of a full stop). */
export function DotBlob() {
  return <span className="mark-diamond" aria-hidden />;
}

/**
 * The closing section shared by the home page and the main inner pages: curved marquee, the audit
 * offer beside the enquiry-flow diagram, social pills, then clocks and legal links.
 * The moving parts are started by useHomeMotion() on the page that renders this.
 */
export default function SiteClose({ cta = "site_closing", locale = "en" }: { cta?: string; locale?: "en" | "ar" }) {
  const ar = locale === "ar";
  return (
    <footer className="home home-close">
      <div className="marquee" data-marquee aria-hidden>
        <svg viewBox="0 0 1400 260" preserveAspectRatio="xMidYMid slice">
          <path id="marquee-curve" d="M -50,235 Q 700,-30 1450,205" fill="none" />
          <text className="marquee__measure" data-measure>
            {ar ? CLOSE_AR.marquee : "get found · get enquiries · follow up · book the call · "}
          </text>
          <text className="marquee__text">
            <textPath href="#marquee-curve" startOffset="0" />
          </text>
        </svg>
      </div>
      <section className="home-shell home-split home-close__main" aria-labelledby="audit-title">
        <div>
          <Label en="Your next step" ar="خطوتك التالية" />
          <h2 id="audit-title" className="home-display">
            {ar ? CLOSE_AR.titleLead : "Let’s find what’s"} <em>{ar ? CLOSE_AR.titleAccent : "slowing you down"}</em>
            <DotBlob />
          </h2>
          <p className="home-split__lead">
            {ar
              ? CLOSE_AR.lead
              : "A free, 60-minute systems audit. A useful plan you keep, whether we work together or not. Your written roadmap follows within 5 business days."}
          </p>
          <ul className="home-close__list">
            {(ar ? CLOSE_AR.deliverables : AUDIT_DELIVERABLES).map((item) => (
              <li key={item}>
                <Check size={18} aria-hidden />
                {item}
              </li>
            ))}
          </ul>
          <a href={ar ? "/ar/contact" : "/contact"} data-cta={cta} className="portfolio-button">
            {ar ? CLOSE_AR.cta : "Book your free systems audit"}
            <ArrowUpRight size={19} aria-hidden className="rtl-flip" />
          </a>
        </div>
        <canvas className="motion-flow" data-flow data-labels={ar ? CLOSE_AR.flowLabels : "Enquiry|Website|CRM|WhatsApp|Booked"} aria-hidden />
      </section>
      <div className="home-shell home-close__follow">
        <Label en="Follow" ar="تابعني" />
        <ul className="home-socials home-socials--large">
          {SHELL_SOCIALS.map((social) => (
            <li key={social.label}>
              <a href={social.href} target="_blank" rel="noreferrer">
                {social.label}
                <ArrowUpRight size={16} aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="home-shell portfolio-footer">
        <span>© {new Date().getFullYear()} {ar ? CLOSE_AR.rights : `${SITE.name} · ${SITE.location}`}</span>
        <ul className="clocks" data-clocks aria-label={ar ? CLOSE_AR.clocksAria : "Local times"}>
          {CLOCKS.map((clock) => (
            <li key={clock.tz} data-clock data-tz={clock.tz}>
              <span className="clocks__city">{ar ? CLOSE_AR.cities[clock.city] : clock.city}</span>{" "}
              <span className="clocks__time" data-clock-time>
                --:--
              </span>
            </li>
          ))}
        </ul>
        <div>
          {ar ? (
            <a href="/" lang="en">
              English
            </a>
          ) : (
            <a href="/ar" lang="ar">
              العربية
            </a>
          )}
          <a href="/privacy">{ar ? CLOSE_AR.privacy : "Privacy"}</a>
          <a href="/terms">{ar ? CLOSE_AR.terms : "Terms"}</a>
        </div>
      </div>
    </footer>
  );
}

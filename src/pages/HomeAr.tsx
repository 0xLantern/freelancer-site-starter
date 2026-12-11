import { ArrowRight, ArrowUpRight, Plus } from "lucide-react";
import {
  FAQS_AR,
  HERO_AR,
  PROCESS_AR,
  RESULTS_STRIP_AR,
  SERVICES_AR,
  SERVICE_PATHS_AR,
  WORK_AR,
} from "../data/homeAr";
import { TOOLS } from "../data/homeBento";
import { SELECTED_WORK } from "../data/portfolioExperience";
import { SHELL_SOCIALS } from "../data/shell";
import GoogleRating from "../components/GoogleRating";
import SiteClose, { DotBlob } from "../components/site/SiteClose";
import ProjectPreviewAr from "../components/home/ProjectPreviewAr";
import SystemDiagram from "../components/home/SystemDiagram";
import Label from "../components/site/Label";
import { useHomeMotion } from "../motion/useMotion";
import "../styles/portfolio.css";
import "../styles/motion.css";
import "../styles/home.css";

/** Same rail colours as the English home: dawn to night. */
const RAIL = [
  { bg: "#efe6d6", fg: "#0b1626" },
  { bg: "#e2cfae", fg: "#0b1626" },
  { bg: "#d4a95c", fg: "#0b1626" },
  { bg: "#3b4a63", fg: "#efeade" },
  { bg: "#1a2a44", fg: "#efeade" },
  { bg: "#0b1626", fg: "#efeade" },
];

/**
 * Arabic home: the English home (Home.tsx) section for section, with the same
 * classes and motion, Arabic copy from data/homeAr.ts.
 */
export default function HomeAr() {
  useHomeMotion();
  return (
    <div id="top" className="portfolio-home home home--ar">
      <canvas className="motion-dot-field" data-dot-field aria-hidden />
      <canvas className="motion-cursor" data-particle-cursor aria-hidden />
      <svg className="motion-defs" aria-hidden focusable="false">
        <filter id="ink-edge" x="-5%" y="-20%" width="110%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.011 0.035" numOctaves={3} seed={7} result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale={90} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>

      {/* ---------------- Hero ---------------- */}
      <header className="home-hero">
        <div className="home-hero__stage">
          {/* Arabic labels: pending a native-speaker review. */}
          <SystemDiagram bare labels={{ site: "الموقع", ads: "الإعلانات", dashboards: "لوحات المتابعة" }} />
          <h1 className="home-hero__title">
            {HERO_AR.title} <span>{HERO_AR.accent}</span>
          </h1>
        </div>
        <div className="home-hero__intro">
          <p className="home-hero__lede">{HERO_AR.lede}</p>
          <div className="home-hero__actions">
            <a href="/ar/contact" data-cta="home_hero" className="portfolio-button">
              {HERO_AR.cta}
              <ArrowUpRight size={19} aria-hidden className="rtl-flip" />
            </a>
          </div>
          <p className="portfolio-cta-note">{HERO_AR.ctaNote}</p>
          <ul className="home-socials" aria-label={HERO_AR.socialsAria}>
            {SHELL_SOCIALS.map((social) => (
              <li key={social.label}>
                <a href={social.href} target="_blank" rel="noreferrer" lang="en">
                  {social.label}
                </a>
              </li>
            ))}
          </ul>
          <GoogleRating className="mt-5" />
        </div>

        <div className="home-tools" aria-label={HERO_AR.toolsAria}>
          <ul className="home-tools__track">
            {[...TOOLS, ...TOOLS].map((tool, i) => (
              <li key={`${tool.label}-${i}`} aria-hidden={i >= TOOLS.length || undefined} lang="en">
                {tool.label}
              </li>
            ))}
          </ul>
        </div>

        <section className="results-strip" aria-labelledby="results-title">
          <h2 id="results-title" className="sr-only">
            {HERO_AR.resultsTitle}
          </h2>
          <div className="reviews" data-reviews>
            <ul className="reviews__track" data-reviews-track role="list">
              {RESULTS_STRIP_AR.map((line) => (
                <li className="review" data-review key={line.slug}>
                  <p className="review__meta" data-review-layer data-depth="4">
                    {line.category}
                  </p>
                  <blockquote className="review__quote" data-review-layer data-depth="10">
                    <p className="review__text" data-review-text>
                      {line.takeaway}
                    </p>
                  </blockquote>
                  <button className="review__more" type="button" data-review-toggle aria-expanded="false" hidden>
                    {HERO_AR.readMore}
                  </button>
                  <a className="review__footer" href={`/ar/case-studies/${line.slug}`} data-review-layer data-depth="4">
                    <strong>{line.client}</strong>
                    <span>
                      {HERO_AR.caseStudy} <ArrowRight size={14} aria-hidden className="rtl-flip" />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </header>

      {/* ---------------- Services ---------------- */}
      <section className="home-section home-services motion-ink-host" id="services" aria-labelledby="services-title">
        <div className="home-shell">
          <Label en="Services" ar="الخدمات" />
          <canvas className="particle-word" data-particle-word data-word={SERVICES_AR.particleWord} aria-hidden />
          <div className="home-split">
            <h2 id="services-title" className="home-display" data-reveal>
              {SERVICES_AR.title}
            </h2>
            <div className="home-split__aside">
              <p>{SERVICES_AR.aside}</p>
              <a href="/ar/pricing" className="portfolio-link">
                {SERVICES_AR.pricingLink}
                <ArrowRight size={15} aria-hidden className="rtl-flip" />
              </a>
            </div>
          </div>

          <div className="home-stages">
            {SERVICE_PATHS_AR.map((path, i) => (
              <article className="home-stage" key={path.id} id={`service-${path.id}`}>
                <div className="home-stage__copy">
                  <span className="home-stage__num">{String(i + 1).padStart(2, "0")}</span>
                  <p className="home-stage__eyebrow">{SERVICES_AR.stages[i]}</p>
                  <h3 className="home-stage__title">{path.title}</h3>
                  <p className="home-stage__quote">«{path.question}»</p>
                  <p>{path.body}</p>
                  <ul className="home-chips">
                    {path.links.map((link) => (
                      <li key={link.href}>
                        <a href={link.href} data-cta="service_path">
                          {link.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                  <a href={path.priceHref} className="portfolio-link">
                    {path.price}
                    <ArrowRight size={15} aria-hidden className="rtl-flip" />
                  </a>
                </div>
                <div className="home-stage__visual">
                  <ProjectPreviewAr slug={path.proof} />
                </div>
              </article>
            ))}
          </div>

          <div className="home-split home-faq">
            <div>
              <h3 className="home-faq__title">{SERVICES_AR.faqTitle}</h3>
              <p>
                {SERVICES_AR.faqIntro}{" "}
                <a href="/ar/contact" className="portfolio-link">
                  {SERVICES_AR.faqAll}
                </a>
              </p>
            </div>
            <div className="home-faq__list">
              {FAQS_AR.slice(0, 5).map((faq, i) => (
                <details key={faq.q} open={i === 0}>
                  <summary>
                    {faq.q}
                    <Plus size={18} aria-hidden />
                  </summary>
                  <p>{faq.a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
        <div className="ink" data-ink aria-hidden>
          <div className="ink__edge">
            <div className="ink__fill" data-ink-fill />
          </div>
        </div>
      </section>

      {/* ---------------- Process rail ---------------- */}
      <section className="process-rail" data-method data-scroll-per-panel="1" aria-labelledby="process-title">
        <ol className="process-rail__track" data-method-track>
          <li className="process-rail__panel process-rail__panel--intro" data-bg={RAIL[0].bg} data-fg={RAIL[0].fg}>
            <Label en="How I work" ar="كيف أعمل" />
            <h2 id="process-title" className="process-rail__title">
              {PROCESS_AR.title}
              <DotBlob />
            </h2>
            <p className="process-rail__lead">{PROCESS_AR.lead}</p>
          </li>
          {PROCESS_AR.steps.map((step, i) => (
            <li
              className="process-rail__panel"
              key={step.no}
              data-bg={RAIL[Math.min(i + 1, RAIL.length - 1)].bg}
              data-fg={RAIL[Math.min(i + 1, RAIL.length - 1)].fg}
            >
              <span className="process-rail__num">{step.no}</span>
              <h3 className="process-rail__step">
                {step.title}
                <DotBlob />
              </h3>
              <p className="process-rail__lead">{step.body}</p>
            </li>
          ))}
        </ol>
        <div className="process-rail__progress" aria-hidden>
          <span />
        </div>
      </section>

      {/* ---------------- Selected work ---------------- */}
      <section className="home-section" id="selected-work" aria-labelledby="work-title">
        <div className="home-shell home-split home-split--work">
          <div>
            <Label en="Selected work" ar="أعمال مختارة" />
            <h2 id="work-title" className="home-display" data-reveal>
              {WORK_AR.title}
            </h2>
            <p className="home-split__lead">{WORK_AR.lead}</p>
            <a href="/ar/case-studies" className="portfolio-link">
              {WORK_AR.all}
              <ArrowRight size={17} aria-hidden className="rtl-flip" />
            </a>
          </div>
          <ul className="home-builds">
            {SELECTED_WORK.map(({ slug }) => {
              const line = RESULTS_STRIP_AR.find((r) => r.slug === slug)!;
              return (
                <li key={slug}>
                  <a href={`/ar/case-studies/${slug}`} data-cta="home_selected_work">
                    <span className="home-builds__eyebrow">{line.category}</span>
                    <strong>{line.client}</strong>
                    <span>{line.takeaway}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <SiteClose cta="home_closing" locale="ar" />
    </div>
  );
}

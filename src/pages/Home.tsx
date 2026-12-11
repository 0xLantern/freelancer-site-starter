import { ArrowRight, ArrowUpRight, Plus } from "lucide-react";
import {
  CASE_STUDIES,
  FAQS,
  PROCESS,
} from "../data/content";
import { HERO, TOOLS } from "../data/homeBento";
import { SELECTED_WORK, SERVICE_PATHS } from "../data/portfolioExperience";
import { SHELL_SOCIALS } from "../data/shell";
import { SITE } from "../site.config";
import GoogleRating from "../components/GoogleRating";
import ProjectPreview from "../components/home/ProjectPreview";
import SystemDiagram from "../components/home/SystemDiagram";
import SiteClose, { DotBlob } from "../components/site/SiteClose";
import Label from "../components/site/Label";
import { useHomeMotion } from "../motion/useMotion";
import "../styles/portfolio.css";
import "../styles/motion.css";
import "../styles/home.css";

/** Results strip: one card per documented case study, in the order they are listed. */
const results = CASE_STUDIES.map(({ slug, client, category, takeaway }) => ({ slug, client, category, takeaway }));
const STAGE_LABELS = ["Get online", "Get found", "Get time back"];
/** The process rail runs from dawn to night: sand, dune, sunset gold, dusk blue, then the night ground. */
const RAIL = [
  { bg: "#efe6d6", fg: "#0b1626" },
  { bg: "#e2cfae", fg: "#0b1626" },
  { bg: "#d4a95c", fg: "#0b1626" },
  { bg: "#3b4a63", fg: "#efeade" },
  { bg: "#1a2a44", fg: "#efeade" },
  { bg: "#0b1626", fg: "#efeade" },
];
/**
 * Home (2026 redesign): a full-width, dark, single-column journey.
 * Hero -> services -> answers -> process rail -> selected work -> closing.
 * Everything is readable before the motion engines load, and without them.
 */
export default function Home() {
  useHomeMotion();
  return (
    <div id="top" className="portfolio-home home">
      {/* Motion layers. Empty until the engines load after hydration; decorative only. */}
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
          <SystemDiagram bare />
          <h1 className="home-hero__title">
            Get found. <span>Get enquiries.</span>
          </h1>
        </div>
        <div className="home-hero__intro">
          <p className="home-hero__lede">
            {HERO.subhead} I’m {SITE.name}. I connect forms, WhatsApp and CRM so your team knows
            where each enquiry came from and who should follow up.
          </p>
          <div className="home-hero__actions">
            <a href="/contact" data-cta="home_hero" className="portfolio-button">
              {HERO.ctaLabel}
              <ArrowUpRight size={19} aria-hidden />
            </a>
          </div>
          <p className="portfolio-cta-note">{HERO.ctaNote}</p>
          <ul className="home-socials" aria-label="Find me on">
            {SHELL_SOCIALS.map((social) => (
              <li key={social.label}>
                <a href={social.href} target="_blank" rel="noreferrer">
                  {social.label}
                </a>
              </li>
            ))}
          </ul>
          <GoogleRating className="mt-5" />
        </div>

        <div className="home-tools" aria-label="Platforms I work with">
          <ul className="home-tools__track">
            {[...TOOLS, ...TOOLS].map((tool, i) => (
              <li key={`${tool.label}-${i}`} aria-hidden={i >= TOOLS.length || undefined}>
                {tool.label}
              </li>
            ))}
          </ul>
        </div>

        <section className="results-strip" aria-labelledby="results-title">
          <h2 id="results-title" className="sr-only">
            Client results in short
          </h2>
          <div className="reviews" data-reviews>
            <ul className="reviews__track" data-reviews-track role="list">
              {results.map((study) => (
                <li className="review" data-review key={study.slug}>
                  <p className="review__meta" data-review-layer data-depth="4">
                    {study.category}
                  </p>
                  <blockquote className="review__quote" data-review-layer data-depth="10">
                    <p className="review__text" data-review-text>
                      {study.takeaway}
                    </p>
                  </blockquote>
                  <button className="review__more" type="button" data-review-toggle aria-expanded="false" hidden>
                    Read more
                  </button>
                  <a className="review__footer" href={`/case-studies/${study.slug}`} data-review-layer data-depth="4">
                    <strong>{study.client}</strong>
                    <span>
                      Case study <ArrowRight size={14} aria-hidden />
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
          <canvas className="particle-word" data-particle-word data-word="get found." data-accent-from="4" aria-hidden />
          <div className="home-split">
            <h2 id="services-title" className="home-display" data-reveal>
              What’s getting in your way?
            </h2>
            <div className="home-split__aside">
              <p>
                Published starting prices. Your scope and fixed proposal follow the free audit.
                Based in {SITE.location}, working with clients anywhere.
              </p>
              <a href="/pricing" className="portfolio-link">
                See pricing and charity rates
                <ArrowRight size={15} aria-hidden />
              </a>
            </div>
          </div>

          <div className="home-stages">
            {SERVICE_PATHS.map((path, i) => (
              <article className="home-stage" key={path.id} id={`service-${path.id}`}>
                <div className="home-stage__copy">
                  <span className="home-stage__num">{String(i + 1).padStart(2, "0")}</span>
                  <p className="home-stage__eyebrow">{STAGE_LABELS[i]}</p>
                  <h3 className="home-stage__title">{path.title}</h3>
                  <p className="home-stage__quote">“{path.question}”</p>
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
                    <ArrowRight size={15} aria-hidden />
                  </a>
                </div>
                <div className="home-stage__visual">
                  <ProjectPreview study={path.proof} />
                </div>
              </article>
            ))}
          </div>

          <div className="home-split home-faq">
            <div>
              <h3 className="home-faq__title">Straight answers.</h3>
              <p>
                The questions people ask first.{" "}
                <a href="/contact" className="portfolio-link">
                  Read all of them
                </a>
              </p>
            </div>
            <div className="home-faq__list">
              {FAQS.slice(0, 5).map((faq, i) => (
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
        {/* The ink that floods up into the process rail below. */}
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
            <Label en="How we work" ar="كيف نعمل" />
            <h2 id="process-title" className="process-rail__title">
              A plan before a build
              <DotBlob />
            </h2>
            <p className="process-rail__lead">
              Understand the problem. Agree the scope. Build, test and hand it over.
            </p>
          </li>
          {PROCESS.map((step, i) => (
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
              Examples of the work.
            </h2>
            <p className="home-split__lead">
              Sample case studies. Replace them with your own work before you publish.
            </p>
            <a href="/case-studies" className="portfolio-link">
              All case studies
              <ArrowRight size={17} aria-hidden />
            </a>
          </div>
          <ul className="home-builds">
            {SELECTED_WORK.map((study) => (
              <li key={study.slug}>
                <a href={`/case-studies/${study.slug}`} data-cta="home_selected_work">
                  <span className="home-builds__eyebrow">{study.category}</span>
                  <strong>{study.client}</strong>
                  <span>{study.takeaway}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------------- Closing ---------------- */}
      <SiteClose cta="home_closing" />
    </div>
  );
}

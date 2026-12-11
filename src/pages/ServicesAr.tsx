import { ArrowRight, Globe2, Layers3, Workflow } from "lucide-react";
import PageHeader from "../components/page/PageHeader";
import Panel from "../components/page/Panel";
import PanelBoard from "../components/page/PanelBoard";
import { PrimaryAction } from "../components/page/PageActions";
import { SERVICE_PAGES } from "../data/servicePages";
import { getServicePageAr } from "../data/servicePagesAr";
import { priceForSlug } from "../data/pricing";
import { RESULTS_STRIP_AR, SERVICE_PATHS_AR } from "../data/homeAr";
import { SERVICES_PAGE_AR, priceLabelAr } from "../data/pagesAr";
import "../styles/portfolio.css";

const ICONS = [Globe2, Layers3, Workflow];
const LINK = "font-bold text-accent-deep underline decoration-accent/40 underline-offset-4 transition hover:decoration-accent";

/** `/ar/services`: Services in Arabic. Same paths, same catalogue, Arabic links. */
export default function ServicesAr() {
  const t = SERVICES_PAGE_AR;
  return (
    <>
      <PageHeader
        eyebrow={t.header.eyebrow}
        title={<>{t.header.title}</>}
        lede={t.header.lede}
        titleClass="text-3xl leading-[1.45] sm:text-4xl"
        actions={<PrimaryAction href="/ar/contact">{t.header.cta}</PrimaryAction>}
        meta={
          <span>
            {t.metaLine}{" "}
            <a href="/ar/pricing" className={LINK}>
              {t.metaRateCard}
            </a>
            {"، "}
            {t.metaStarter}
            {"، "}
            {t.metaCharity}
          </span>
        }
      />

      <section aria-labelledby="service-paths-title" className="mb-12">
        <div className="portfolio-section-head">
          <div>
            <p className="portfolio-eyebrow">{t.pathsEyebrow}</p>
            <h2 id="service-paths-title">{t.pathsTitle}</h2>
          </div>
        </div>
        <div className="service-paths">
          {SERVICE_PATHS_AR.map((path, i) => {
            const Icon = ICONS[i]!;
            const proof = RESULTS_STRIP_AR.find((r) => r.slug === path.proof);
            return (
              <article key={path.id} className="service-path" id={`service-${path.id}`}>
                <Icon size={27} aria-hidden className="text-accent-deep" />
                <p className="path-question">«{path.question}»</p>
                <h3>{path.title}</h3>
                <p>{path.body}</p>
                <a href={path.priceHref} className="portfolio-link path-price">
                  {path.price}
                </a>
                <ul className="path-links">
                  {path.links.map((link) => (
                    <li key={link.href}>
                      <a href={link.href} data-cta="service_path" className="portfolio-link">
                        {link.label}
                        <ArrowRight size={16} aria-hidden className="rtl-flip" />
                      </a>
                    </li>
                  ))}
                </ul>
                {proof && (
                  <a href={`/ar/case-studies/${path.proof}`} className="path-proof portfolio-link">
                    {t.seeWork}
                    {proof.client}
                    <ArrowRight size={16} aria-hidden className="rtl-flip" />
                  </a>
                )}
              </article>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="service-catalogue-title">
        <div className="portfolio-section-head">
          <div>
            <p className="portfolio-eyebrow">{t.catalogueEyebrow}</p>
            <h2 id="service-catalogue-title">{t.catalogueTitle}</h2>
          </div>
        </div>
        <PanelBoard cols="board:grid-cols-3 board:gap-4">
          {SERVICE_PAGES.map((service) => {
            const ar = getServicePageAr(service.slug);
            if (!ar) return null;
            const point = priceForSlug(service.slug);
            return (
              <Panel
                key={service.slug}
                headingLevel="h3"
                icon={service.icon}
                label={ar.navLabel}
                href={`/ar/${service.slug}`}
                footer={<p className="text-sm font-bold text-accent-deep">{point ? priceLabelAr(point) : t.noPrice}</p>}
              />
            );
          })}
        </PanelBoard>
      </section>
    </>
  );
}

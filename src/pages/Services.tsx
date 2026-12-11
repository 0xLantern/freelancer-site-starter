import ServicePaths from "../components/home/ServicePaths";
import PageHeader from "../components/page/PageHeader";
import Panel from "../components/page/Panel";
import PanelBoard from "../components/page/PanelBoard";
import { PrimaryAction } from "../components/page/PageActions";
import { SERVICE_PAGES } from "../data/servicePages";
import { NONPROFIT, PRICING, STARTER, aed, priceForSlug, priceLabel } from "../data/pricing";

/** Problem-led paths first, with every detailed service still available. */
export default function Services() {
  return (
    <>
      <PageHeader
        eyebrow="Services"
        title={<>Websites, SEO and automation</>}
        lede="I build websites for small businesses, help people find them in search, and automate the follow-up behind them."
        actions={<PrimaryAction href="/contact">Book a free audit</PrimaryAction>}
        meta={
          <span>
            {PRICING.line}{" "}
            <a
              href="/pricing"
              className="font-bold text-accent-deep underline decoration-accent/40 underline-offset-4 transition hover:decoration-accent"
            >
              See the full rate card
            </a>
            , including {STARTER.name} at a fixed {aed(STARTER.price)}. {NONPROFIT.who}: {NONPROFIT.label}.
          </span>
        }
      />

      <section aria-labelledby="service-paths-title" className="mb-12">
        <div className="portfolio-section-head"><div><p className="portfolio-eyebrow">Choose by the problem</p><h2 id="service-paths-title">Three ways to move forward.</h2></div></div>
        <ServicePaths />
      </section>
      <section aria-labelledby="service-catalogue-title">
      <div className="portfolio-section-head"><div><p className="portfolio-eyebrow">The full catalogue</p><h2 id="service-catalogue-title">Already know what you need?</h2></div></div>
      <PanelBoard cols="board:grid-cols-3 board:gap-4">
        {SERVICE_PAGES.map((service) => {
          const point = priceForSlug(service.slug);
          return (
            <Panel
              key={service.slug}
              headingLevel="h3"
              icon={service.icon}
              label={service.navLabel}
              href={`/${service.slug}`}
              footer={
                <p className="text-sm font-bold text-accent-deep">
                  {point ? priceLabel(point) : "Priced after the free audit"}
                </p>
              }
            />
          );
        })}
      </PanelBoard>
      </section>
    </>
  );
}

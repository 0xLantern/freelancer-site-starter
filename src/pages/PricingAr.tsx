import { m } from "framer-motion";
import { Check } from "lucide-react";
import PageHeader from "../components/page/PageHeader";
import { PrimaryAction } from "../components/page/PageActions";
import TabbedViews from "../components/page/TabbedViews";
import { PACKAGES } from "../data/content";
import { NONPROFIT, RATE_CARD } from "../data/pricing";
import { aedAr } from "../data/homeAr";
import {
  PACKAGES_AR,
  PRICING_AR,
  PRICING_FAQS_AR,
  packagePriceAr,
  priceLabelAr,
  serviceNameAr,
} from "../data/pagesAr";
import { fadeUp, stagger, VIEWPORT } from "../lib/motion";

const TH = "px-3 py-1.5 font-technical text-eyebrow font-extrabold text-accent-deep";

/**
 * `/ar/pricing`: Pricing in Arabic. Every figure comes from RATE_CARD and
 * PACKAGES, so the two languages always quote the same numbers. Same tabs,
 * same "every view stays in the DOM" rule as the English page.
 */
export default function PricingAr() {
  const t = PRICING_AR;
  const half = Math.ceil(RATE_CARD.length / 2);
  return (
    <>
      <PageHeader
        eyebrow={t.header.eyebrow}
        title={<>{t.header.title}</>}
        lede={t.header.lede}
        titleClass="text-3xl leading-[1.45] sm:text-4xl"
      />

      <section className="mb-8 grid gap-3 sm:grid-cols-2" aria-label={t.scopeAria}>
        <div className="rounded-card border border-line bg-panel p-5">
          <h2 className="text-lg font-bold">{t.starterTitle}</h2>
          <p className="my-3 text-fg-soft">{t.starterBody}</p>
          <PrimaryAction href="/ar/contact">{t.starterCta}</PrimaryAction>
        </div>
        <div className="rounded-card border border-line bg-panel p-5">
          <h2 className="text-lg font-bold">{t.customTitle}</h2>
          <p className="my-3 text-fg-soft">
            {t.customLead} <a className="underline" href="/ar/case-studies/sample-website-redesign">{t.customWebsite}</a> {t.customMid}{" "}
            <a className="underline" href="/ar/case-studies/sample-booking-automation">{t.customAutomation}</a>{t.customTail}
          </p>
          <PrimaryAction href="/ar/contact">{t.customCta}</PrimaryAction>
        </div>
      </section>

      <TabbedViews
        label={t.tabsLabel}
        views={[
          {
            id: "rate-card",
            label: t.rateCard,
            note: t.rateCardNote,
            content: (
              <m.section variants={stagger} initial="hidden" whileInView="show" viewport={VIEWPORT}>
                <h2 className="sr-only">{t.rateTitle}</h2>
                <div className="grid gap-3 board:grid-cols-2">
                  {[RATE_CARD.slice(0, half), RATE_CARD.slice(half)].map((rows, h) => (
                    <m.div
                      key={h}
                      variants={fadeUp}
                      className="overflow-x-auto rounded-card border border-line bg-panel shadow-card"
                    >
                      <table className="w-full border-collapse text-start">
                        <caption className="sr-only">{t.caption(h + 1)}</caption>
                        <thead>
                          <tr className="border-b border-line">
                            <th scope="col" className={`${TH} text-start`}>{t.colService}</th>
                            <th scope="col" className={`${TH} text-end`}>{t.colFrom}</th>
                            <th scope="col" className={`${TH} text-end`}>{t.colCharity}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {rows.map((point) => (
                            <tr key={point.service} className="border-b border-line-soft last:border-0">
                              <th scope="row" className="px-3 py-1 text-start text-[0.85rem] font-bold leading-tight text-fg">
                                {point.pageSlug ? (
                                  <a href={`/ar/${point.pageSlug}`} className="hover:text-accent-deep">
                                    {serviceNameAr(point)}
                                  </a>
                                ) : (
                                  serviceNameAr(point)
                                )}
                              </th>
                              <td className="whitespace-nowrap px-3 py-1 text-end text-[0.85rem] font-semibold text-fg-soft">
                                {priceLabelAr(point)}
                              </td>
                              <td className="whitespace-nowrap px-3 py-1 text-end text-[0.85rem] font-semibold text-accent-deep">
                                {aedAr(point.from * NONPROFIT.rate)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </m.div>
                  ))}
                </div>
                <m.p variants={fadeUp} className="mt-2 text-[0.82rem] leading-snug text-fg-soft">
                  {t.rateNote}
                </m.p>
              </m.section>
            ),
          },
          {
            id: "packages",
            label: t.packages,
            note: t.packagesNote,
            content: (
              <m.section variants={stagger} initial="hidden" whileInView="show" viewport={VIEWPORT}>
                <h2 className="sr-only">{t.packagesTitle}</h2>
                <ul className="grid gap-3 sm:grid-cols-2 board:grid-cols-4">
                  {PACKAGES_AR.map((pkg, i) => {
                    const en = PACKAGES[i]!;
                    return (
                      <m.li
                        key={pkg.name}
                        variants={fadeUp}
                        className={`flex flex-col rounded-card border bg-panel p-4 shadow-card transition duration-300 ease-smooth hover:-translate-y-[2px] hover:shadow-card-hover ${
                          en.featured ? "border-accent/60" : "border-line hover:border-accent/45"
                        }`}
                      >
                        <h3 className="font-display text-base font-extrabold leading-tight text-fg">
                          {pkg.name}{" "}
                          <span className="font-technical text-xs font-semibold text-fg-faint">{pkg.pitch}</span>
                        </h3>
                        <p className="mt-1 font-display text-xl font-extrabold leading-none text-accent-deep">
                          {packagePriceAr(en.price)}{" "}
                          <span className="font-technical text-xs font-semibold text-fg-faint">{pkg.note}</span>
                        </p>
                        <p className="mt-1.5 text-[0.82rem] leading-snug text-fg-soft">{pkg.body}</p>
                        <a
                          href={pkg.href}
                          className="mt-auto inline-block pt-2 text-[0.82rem] font-bold text-accent-deep underline decoration-accent/40 underline-offset-4 transition hover:decoration-accent"
                        >
                          {pkg.cta}
                        </a>
                      </m.li>
                    );
                  })}
                </ul>
              </m.section>
            ),
          },
          {
            id: "questions",
            label: t.questions,
            note: `${PRICING_FAQS_AR.length}`,
            content: (
              <m.section variants={stagger} initial="hidden" whileInView="show" viewport={VIEWPORT}>
                <h2 className="sr-only">{t.questionsTitle}</h2>
                {/* Emitted as FAQPage markup for /ar/pricing; both read PRICING_FAQS_AR. */}
                <dl className="grid gap-2 board:grid-cols-2">
                  {PRICING_FAQS_AR.map((faq) => (
                    <m.div key={faq.q} variants={fadeUp} className="rounded-card border border-line bg-panel p-4 shadow-card">
                      <dt className="font-display text-[0.95rem] font-extrabold leading-tight text-fg">{faq.q}</dt>
                      <dd className="mt-1.5 text-[0.85rem] leading-snug text-fg-soft">{faq.a}</dd>
                    </m.div>
                  ))}
                </dl>
              </m.section>
            ),
          },
          {
            id: "nonprofit",
            label: t.charity,
            note: t.charityNote,
            content: (
              <m.section variants={stagger} initial="hidden" whileInView="show" viewport={VIEWPORT}>
                <h2 className="sr-only">{t.charityTitle}</h2>
                <m.p variants={fadeUp} className="max-w-[68ch] text-[0.95rem] leading-relaxed text-fg-soft">
                  {t.charityBody}
                </m.p>
                <m.ul variants={fadeUp} className="mt-3 grid gap-2 sm:grid-cols-3">
                  {t.charityWho.map((who) => (
                    <li
                      key={who}
                      className="flex items-start gap-2 rounded-card border border-line bg-panel px-4 py-2.5 text-sm font-semibold text-fg shadow-card"
                    >
                      <Check size={16} strokeWidth={2.6} aria-hidden className="mt-0.5 shrink-0 text-accent-deep" />
                      {who}
                    </li>
                  ))}
                </m.ul>
              </m.section>
            ),
          },
        ]}
      />
    </>
  );
}

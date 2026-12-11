import { ArrowUpRight, Check, MapPin, UserRoundCheck } from "lucide-react";
import AboutIntro from "../components/about/AboutIntro";
import BigHead from "../components/site/BigHead";
import SiteClose from "../components/site/SiteClose";
import { useHomeMotion } from "../motion/useMotion";
import TabbedViews from "../components/page/TabbedViews";
import { GhostAction, PrimaryAction } from "../components/page/PageActions";
import { CONTACT } from "../data/contact";
import engineeringSkills from "../data/engineeringSkills.json";
import { SHELL_IDENTITY } from "../data/shell";
import { SITE } from "../site.config";
import { ABOUT_AR } from "../data/pagesAr";

/** `/ar/about`: About in Arabic, section for section. */
export default function AboutAr() {
  useHomeMotion();
  const t = ABOUT_AR;
  return (
    <>
      <BigHead
        crumb={t.crumb}
        home={{ label: t.home, href: "/ar" }}
        centred
        title={<>{t.title}</>}
        lede={t.lede}
        media={
          <canvas
            className="about-portrait"
            data-particle-portrait
            data-src={SHELL_IDENTITY.portrait}
            role="img"
            aria-label={t.portraitAria}
          />
        }
      >
        <span className="about-meta">
          <UserRoundCheck size={14} strokeWidth={2.2} aria-hidden />
          {SITE.taglineAr}
        </span>
        <span className="about-meta">
          <MapPin size={14} strokeWidth={2.2} aria-hidden />
          {t.place}
        </span>
        <div className="about-actions">
          <PrimaryAction href="/ar/contact">{t.bookAudit}</PrimaryAction>
        </div>
      </BigHead>

      <section aria-labelledby="engineering-skills" className="about-rows">
        <h2 id="engineering-skills" className="sr-only">
          {t.skillsTitle}
        </h2>
        <ol>
          {engineeringSkills.map(({ title, tools }, i) => (
            <li key={title}>
              <details>
                <summary>
                  <span className="about-rows__title">{t.skills[title] ?? title}</span>
                  <span className="about-rows__num">{String(i + 1).padStart(2, "0")}</span>
                </summary>
                <p dir="ltr">{tools}</p>
              </details>
            </li>
          ))}
        </ol>
        <p className="about-rows__note">
          {t.rowsLead}{" "}
          <a className="underline" href="/ar/case-studies/sample-website-redesign">
            {t.rowsFlutter}
          </a>{" "}
          {t.rowsAnd}
          <a className="underline" href="/ar/case-studies/sample-booking-automation">
            {t.rowsShop}
          </a>{" "}
          {t.rowsTail}
        </p>
      </section>

      <AboutIntro locale="ar" />

      <section
        id="availability"
        aria-labelledby="availability-title"
        className="my-4 scroll-mt-24 rounded-card border border-line bg-panel p-4 shadow-card sm:p-5"
      >
        <h2 id="availability-title" className="font-display text-xl font-semibold text-fg">
          {t.availabilityTitle}
        </h2>
        <p className="mt-2 text-fg-soft">{t.availability}</p>
        <div className="mt-3">
          <GhostAction href={`mailto:${CONTACT.email}`}>{t.emailRole}</GhostAction>
        </div>
      </section>

      <TabbedViews
        className="mt-3 board:mt-2"
        label={t.tabsLabel}
        views={[
          {
            id: "recent-work",
            label: t.tabProjects,
            content: (
              <ul className="grid gap-2 sm:grid-cols-2">
                {t.projects.map(({ slug, title, work }) => (
                  <li key={slug} className="rounded-card border border-line bg-panel p-3 text-[0.9rem] text-fg-soft shadow-card">
                    <a
                      href={`/ar/case-studies/${slug}`}
                      className="inline-flex items-center gap-1.5 rounded py-1 font-bold text-accent-deep underline underline-offset-4"
                    >
                      {title} <ArrowUpRight size={14} aria-hidden className="rtl-flip" />
                    </a>
                    <p className="mt-1 leading-snug">{work}</p>
                  </li>
                ))}
              </ul>
            ),
          },
          {
            id: "how-i-work",
            label: t.tabHow,
            content: (
              <div className="max-w-[92ch] space-y-2 text-[0.95rem] leading-snug text-fg-soft">
                {t.how.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            ),
          },
          {
            id: "my-approach",
            label: t.tabApproach,
            content: (
              <ul className="grid gap-2 sm:grid-cols-2 board:grid-cols-4">
                {t.focus.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 rounded-card border border-line bg-panel p-3 text-[0.9rem] leading-snug text-fg-soft shadow-card"
                  >
                    <Check size={16} className="mt-0.5 shrink-0 text-accent" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
            ),
          },
          {
            id: "why-i-do-it",
            label: t.tabWhy,
            content: (
              <p className="max-w-[60ch] rounded-card border border-line bg-panel p-4 font-display text-[1.05rem] leading-snug text-fg shadow-card">
                {t.why}
              </p>
            ),
          },
        ]}
      />
      <SiteClose cta="about_closing" locale="ar" />
    </>
  );
}

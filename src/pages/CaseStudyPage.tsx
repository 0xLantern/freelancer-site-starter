import { ArrowLeft, ArrowRight, ArrowUpRight, CalendarCheck, Check, ExternalLink, Handshake, Images, Layers, Quote, Target, TrendingUp, Wrench } from "lucide-react";
import { CASE_STUDIES, type CaseStudy } from "../data/content";
import { SERVICE_PAGES } from "../data/servicePages";
import { getCaseStudyEnquiry } from "../data/caseStudyEnquiries";
import { ProjectVisual } from "../components/home/ProjectPreview";
import PageHeader from "../components/page/PageHeader";
import Panel from "../components/page/Panel";
import PanelBoard from "../components/page/PanelBoard";
import { GhostAction, PrimaryAction, ShareAction } from "../components/page/PageActions";
import ReadingProgress from "../components/fx/ReadingProgress";
import CountUp from "../components/fx/CountUp";
import { CONTACT, whatsappHref } from "../data/contact";
import { formatDate } from "../data/insights";
import { SITE } from "../site.config";

/** Every visible English string on the page; CaseStudyPageAr passes the Arabic. */
export const CASE_STUDY_UI = {
  bookAudit: "Book a free audit",
  askWhatsApp: "Ask on WhatsApp",
  allProjects: "All projects",
  cameTogether: "How it came together",
  fit: "Why it was a fit",
  skills: "Skills",
  tookFrom: "What I took from it",
  pickTime: "Pick a time to talk",
  visitSite: "Visit live site",
  journey: "The journey, step by step",
  challenge: "Challenge",
  needed: "What needed to change",
  did: "What I did",
  changed: "What changed",
  howIWorked: "How I worked",
  tools: "Tools",
  projectAlt: (client: string) => `${client} project`,
  measured: "Measured result",
  delivered: "Delivered",
  work: "The work",
  placeholder: "Placeholder: image to come",
  outcome: "The outcome",
  results: { "Results so far": "Results so far", "Starting point": "Starting point" } as Record<string, string>,
  stack: "Stack",
  next: "What I would do next",
  explore: "Explore service",
  more: "More case studies",
  prev: "Previous case study",
  nextStudy: "Next case study",
  updated: "Updated",
  visual: {
    screen: "Published website",
    screenAlt: (client: string) => `${client}: screenshot of the published website`,
    journey: "Documented enquiry journey",
    stats: "Published campaign results",
    system: "Delivered system · overview",
  },
};
export type CaseStudyUi = typeof CASE_STUDY_UI;

/** Set by CaseStudyPageAr; absent, the page is English. */
export type CaseStudyLocale = {
  ui: CaseStudyUi;
  /** Where "All projects" and previous/next point, e.g. "/ar/case-studies". */
  base: string;
  /** The contact page, e.g. "/ar/contact". */
  contact: string;
  enquiryLabel?: string;
  whatsapp: (client: string) => string;
  /** The client name to show for another study (previous/next). */
  clientOf: (slug: string) => string;
  /** A related service's label and link, or undefined to leave it out. */
  service: (slug: string) => { label: string; href: string } | undefined;
  /** The About page the byline links to, and the date format. */
  about: string;
  date: (iso: string) => string;
};

export default function CaseStudyPage({ study, loc }: { study: CaseStudy; loc?: CaseStudyLocale }) {
  const ui = loc?.ui ?? CASE_STUDY_UI;
  const base = loc?.base ?? "/case-studies";
  const contact = loc?.contact ?? "/contact";
  const services = SERVICE_PAGES.filter((service) => study.relatedServices.includes(service.slug)).flatMap((service) => {
    const local = loc ? loc.service(service.slug) : { label: service.navLabel, href: `/${service.slug}` };
    return local ? [{ ...service, ...local }] : [];
  });
  const clientOf = (s: CaseStudy) => (loc ? loc.clientOf(s.slug) : s.client);
  // Studies written in four headed sections (see `howIWorked` in content.ts)
  // use exactly those headings and nothing else around them.
  const fourPart = Boolean(study.howIWorked && study.results);
  const enquiry = getCaseStudyEnquiry(study.slug);
  const enquiryHref = enquiry ? `${contact}?case=${encodeURIComponent(study.slug)}#contact` : contact;
  const enquiryLabel = loc ? (loc.enquiryLabel ?? ui.bookAudit) : (enquiry?.action ?? ui.bookAudit);
  // Previous and next in the order /case-studies lists them, wrapping round.
  const at = CASE_STUDIES.findIndex((item) => item.slug === study.slug);
  const prev = CASE_STUDIES.length > 1 && at >= 0 ? CASE_STUDIES[(at - 1 + CASE_STUDIES.length) % CASE_STUDIES.length] : null;
  const next = CASE_STUDIES.length > 1 && at >= 0 ? CASE_STUDIES[(at + 1) % CASE_STUDIES.length] : null;

  // Related services, shown in both layouts.
  const servicePanels = services.map((service) => (
    <Panel
      key={service.slug}
      icon={service.icon}
      label={service.label}
      href={service.href}
      headingLevel="p"
      span="lg:col-span-4"
    >
      <span className="font-technical text-[0.62rem] font-bold uppercase tracking-[0.14em] text-fg-faint">
        {ui.explore}
      </span>
    </Panel>
  ));

  return (
    <>
      <ReadingProgress />
      <PageHeader
        eyebrow={study.category}
        title={study.title ?? study.client}
        lede={study.summary}
        meta={
          <>
            {study.clientAr && (
              <span lang="ar" dir="rtl" className="font-sans text-sm font-semibold text-fg">
                {study.clientAr}
              </span>
            )}
            {/* Byline and dates, as on the insights: the author links to the
                page the Article schema names, and <time> keeps the date a
                person reads and the one a crawler reads the same. */}
            <a href={loc?.about ?? "/about"} rel="author" className="font-semibold text-accent-deep underline decoration-accent/40 underline-offset-4 transition hover:decoration-accent">
              {SITE.name}
            </a>
            <time dateTime={study.published}>{(loc?.date ?? formatDate)(study.published)}</time>
            {study.updated && (
              <span>
                {ui.updated} <time dateTime={study.updated}>{(loc?.date ?? formatDate)(study.updated)}</time>
              </span>
            )}
            <span>{study.location}</span>
            {study.year && <span>{study.year}</span>}
            {study.role && <span>{study.role}</span>}
          </>
        }
        actions={
          <>
            <PrimaryAction href={enquiryHref}>{enquiryLabel}</PrimaryAction>
            {study.journey && !study.story && (
              <GhostAction href={whatsappHref(loc ? loc.whatsapp(study.client) : `Hi, I read your ${study.client} case study and I'd like to discuss a project.`)} external>
                {ui.askWhatsApp}
              </GhostAction>
            )}
            <GhostAction
              href={base}
              icon={<ArrowLeft size={15} strokeWidth={2.2} aria-hidden className="rtl-flip" />}
            >
              {ui.allProjects}
            </GhostAction>
            <ShareAction title={study.title ?? study.client} />
          </>
        }
      />

      {study.story ? (
        <PanelBoard>
          <Panel icon={Target} label={study.story.neededLabel} span="lg:col-span-12">
            <p className="max-w-[72ch] text-[0.95rem] leading-relaxed text-fg-soft">{study.challenge}</p>
          </Panel>
          <Panel icon={TrendingUp} label={ui.cameTogether} span="lg:col-span-12">
            <ol className="relative ms-2 space-y-5 border-s-2 border-line ps-6">
              {study.journey?.map((step) => (
                <li key={step.title} className="relative">
                  <span aria-hidden className="absolute -start-[1.95rem] top-1 h-3.5 w-3.5 rounded-full border-2 border-panel bg-accent" />
                  <h3 className="font-display text-base font-bold text-fg">{step.title}</h3>
                  <p className="mt-1 max-w-[65ch] text-sm leading-relaxed text-fg-soft">{step.detail}</p>
                </li>
              ))}
            </ol>
            <p className="mt-2 font-technical text-xs font-bold uppercase tracking-[0.12em] text-accent-deep">{study.story.timelineNote}</p>
          </Panel>
          <Panel icon={Layers} label={ui.fit} span="lg:col-span-12">
            <ul className="flex flex-wrap gap-2" aria-label={ui.skills}>
              {study.story.skills.map((skill) => (
                <li key={skill} className="rounded-full border border-line bg-panel-alt px-3 py-1 text-xs font-semibold text-fg-soft">
                  {skill}
                </li>
              ))}
            </ul>
            <ul className="mt-2 space-y-2">
              {study.story.fit.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm leading-snug text-fg-soft">
                  <Check size={15} className="mt-0.5 shrink-0 text-accent" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
          </Panel>
          <Panel icon={Quote} label={ui.tookFrom} span="lg:col-span-12">
            <p className="max-w-[72ch] text-[0.95rem] leading-relaxed text-fg-soft">{study.story.reflection}</p>
          </Panel>
          <Panel icon={Handshake} label={study.story.cta} span="lg:col-span-12">
            <div className="flex flex-wrap items-center gap-4">
              <PrimaryAction href={enquiryHref}>{enquiryLabel}</PrimaryAction>
              {/* SITE.calendar is "" until a booking link is set; no link then. */}
              {CONTACT.calendar && (
                <a
                  href={CONTACT.calendar}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cta="case_study_calendar"
                  className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-fg-soft transition hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-panel"
                >
                  <CalendarCheck size={14} aria-hidden />
                  {ui.pickTime}
                </a>
              )}
              {study.url && (
                <a
                  href={study.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-fg-soft transition hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-panel"
                >
                  {ui.visitSite}
                  <ExternalLink size={14} aria-hidden />
                </a>
              )}
            </div>
          </Panel>
          {servicePanels}
        </PanelBoard>
      ) : (<>
      <div className="portfolio-detail-visual"><ProjectVisual study={study} detail labels={ui.visual} /></div>
      <PanelBoard>
        {study.journey && (
          <Panel icon={TrendingUp} label={ui.journey} span="lg:col-span-12">
            <ol className="grid gap-3 sm:grid-cols-3">
              {study.journey.map((step, index) => (
                <li key={step.title} className="rounded-xl border border-line bg-panel-alt p-4">
                  <span className="font-technical text-xs font-bold text-accent-deep">0{index + 1}</span>
                  <h3 className="mt-2 font-display text-base font-bold text-fg">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-fg-soft">{step.detail}</p>
                </li>
              ))}
            </ol>
          </Panel>
        )}
        {/* The problem and the work */}
        <Panel icon={Target} label={fourPart ? ui.challenge : ui.needed} span="lg:col-span-7">
          <p className="text-[0.95rem] leading-relaxed text-fg-soft">{study.challenge}</p>
          <div className="mt-2 border-t border-line pt-4">
            <p className="font-technical text-[0.62rem] font-bold uppercase tracking-[0.16em] text-accent-deep">
              {fourPart ? ui.did : ui.changed}
            </p>
            <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {study.approach.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm leading-snug text-fg-soft">
                  <Check size={16} className="mt-0.5 shrink-0 text-accent" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </Panel>

        {/* Client mark and the proof panel share the right column.
            `stats` and `scope` are mutually exclusive in the data, so exactly
            one of them lands here — together with the mark they fill the
            column beside the tall problem/approach panel, instead of one
            stretched card holding a small logo in a lot of empty space. */}
        {fourPart ? (
          <Panel icon={Handshake} label={ui.howIWorked} span="lg:col-span-5">
            {study.howIWorked!.split("\n\n").map((para) => (
              <p key={para} className="text-[0.95rem] leading-relaxed text-fg-soft">{para}</p>
            ))}
            {study.tools && (
              <div className="mt-2 border-t border-line pt-4">
                <p className="font-technical text-[0.62rem] font-bold uppercase tracking-[0.16em] text-accent-deep">{ui.tools}</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {study.tools.map((tool) => (
                    <li key={tool} className="rounded-full border border-line bg-panel-alt px-3 py-1 text-xs font-semibold text-fg-soft">
                      {tool}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Panel>
        ) : (
        <div className="flex flex-col gap-3 sm:gap-4 lg:col-span-5">
          {study.image && (
            <Panel tone="plain">
              {/* min-h: the logo box (max-h-20 plus padding) is reserved before the lazy logo loads, so nothing below it moves. */}
              <div className="flex min-h-[7.5rem] items-center justify-center rounded-card border border-line bg-plate px-5 py-5 shadow-card">
                <img
                  src={study.image}
                  {...study.imageSize}
                  alt={ui.projectAlt(study.client)}
                  loading="lazy"
                  decoding="async"
                  className="max-h-20 w-auto max-w-full object-contain"
                />
              </div>
            </Panel>
          )}

          {study.stats && (
            <Panel icon={TrendingUp} label={ui.measured}>
              <dl className="grid grid-cols-2 gap-2">
                {study.stats.map((stat) => (
                  <div key={stat.label} className="rounded-xl border border-line bg-panel-alt p-3">
                    <dt className="sr-only">{stat.label}</dt>
                    <dd>
                      <span className="font-display text-2xl font-extrabold text-accent-deep">
                        <CountUp value={stat.value} />
                      </span>
                      <span className="mt-1 block text-[0.7rem] leading-tight text-fg-soft">
                        {stat.label}
                      </span>
                    </dd>
                  </div>
                ))}
              </dl>
              {study.statsNote && (
                <p className="mt-3 text-xs leading-relaxed text-fg-faint">{study.statsNote}</p>
              )}
            </Panel>
          )}

          {study.scope && (
            <Panel icon={Wrench} label={ui.delivered}>
              <ul className="space-y-2">
                {study.scope.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-fg-soft">
                    <Check size={15} className="mt-0.5 shrink-0 text-accent" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </div>
        )}

        {study.gallery && (
          <Panel icon={Images} label={ui.work} span="lg:col-span-12">
            <div className="grid gap-4 sm:grid-cols-3">
              {study.gallery.map((image) => (
                <figure
                  key={image.src}
                  className={image.width > image.height ? "sm:col-span-3" : undefined}
                >
                  <img
                    src={image.src}
                    alt={image.alt}
                    width={image.width}
                    height={image.height}
                    loading="lazy"
                    decoding="async"
                    className="h-auto w-full rounded-xl border border-line"
                  />
                  <figcaption className="mt-2 text-xs leading-relaxed text-fg-faint">{image.caption}</figcaption>
                </figure>
              ))}
            </div>
          </Panel>
        )}

        {/* Image grids by section */}
        {study.galleries?.map((section) => (
          <Panel key={section.heading} icon={Images} label={section.heading} span="lg:col-span-12">
            {section.note && <p className="text-sm leading-relaxed text-fg-soft">{section.note}</p>}
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {section.items.map((item) => (
                <li key={item.caption}>
                  <figure className="flex h-full flex-col gap-2">
                    {item.src ? (
                      <img
                        src={item.src}
                        alt={item.alt}
                        loading="lazy"
                        decoding="async"
                        width={1600}
                        height={1200}
                        className="aspect-[4/3] w-full rounded-xl border border-line bg-plate object-cover"
                      />
                    ) : (
                      // Placeholder until the real image is supplied.
                      <div
                        role="img"
                        aria-label={`Placeholder: ${item.alt}`}
                        className="flex aspect-[4/3] w-full items-center justify-center rounded-xl border-2 border-dashed border-line bg-panel-alt p-4 text-center font-technical text-xs font-bold uppercase tracking-[0.14em] text-fg-soft"
                      >
                        {ui.placeholder}
                      </div>
                    )}
                    <figcaption className="text-sm leading-snug text-fg-soft">{item.caption}</figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          </Panel>
        ))}

        {/* Outcome */}
        <Panel icon={fourPart ? TrendingUp : Quote} label={fourPart ? (ui.results[study.results!.heading] ?? study.results!.heading) : ui.outcome} span="lg:col-span-12">
          {fourPart ? (
            <p className="max-w-[72ch] text-[0.95rem] leading-relaxed text-fg-soft">{study.results!.text}</p>
          ) : (
          <p className="font-display text-xl italic leading-relaxed text-fg sm:text-2xl">
            {study.takeaway}
          </p>
          )}
          {study.outcomes && (
            <>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                {study.outcomes.map((outcome) => (
                  <div key={outcome.title} className="rounded-xl border border-line bg-panel-alt p-4">
                    <h3 className="font-display text-base font-bold text-fg">{outcome.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-fg-soft">{outcome.detail}</p>
                  </div>
                ))}
              </div>
              {study.outcomesNote && (
                <p className="mt-3 text-xs leading-relaxed text-fg-faint">{study.outcomesNote}</p>
              )}
            </>
          )}
          {study.clientQuote && (
            <figure className="mt-4 border-s-2 border-accent/50 ps-5">
              <blockquote className="font-display text-lg italic leading-relaxed text-fg">
                &ldquo;{study.clientQuote.text}&rdquo;
              </blockquote>
              <figcaption className="mt-2 text-sm text-fg-faint">
                {study.clientQuote.name}, {study.clientQuote.role}
              </figcaption>
            </figure>
          )}
          <div className="mt-2 flex flex-wrap items-center gap-4">
            <a
              href={enquiryHref}
              data-cta="case-study-outcome"
              className="inline-flex items-center gap-1.5 rounded py-1 text-sm font-semibold text-accent-deep transition hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-panel"
            >
              {enquiryLabel}
              <ArrowUpRight size={15} strokeWidth={2.3} aria-hidden className="rtl-flip" />
            </a>
            {CONTACT.calendar && (
              <a
                href={CONTACT.calendar}
                target="_blank"
                rel="noopener noreferrer"
                data-cta="case_study_calendar"
                className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-fg-soft transition hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-panel"
              >
                <CalendarCheck size={14} aria-hidden />
                {ui.pickTime}
              </a>
            )}
            {study.url && (
              <a
                href={study.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-fg-soft transition hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-panel"
              >
                {ui.visitSite}
                <ExternalLink size={14} aria-hidden />
              </a>
            )}
          </div>
        </Panel>

        {study.stack && (
          <Panel icon={Layers} label={ui.stack} span="lg:col-span-5">
            <ul className="space-y-2">
              {study.stack.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-fg-soft">
                  <Check size={15} className="mt-0.5 shrink-0 text-accent" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
          </Panel>
        )}
        {study.next && (
          <Panel icon={ArrowRight} label={ui.next} span={study.stack ? "lg:col-span-7" : "lg:col-span-12"}>
            <ul className="space-y-2">
              {study.next.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm leading-snug text-fg-soft">
                  <ArrowRight size={15} className="mt-0.5 shrink-0 text-accent rtl-flip" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
          </Panel>
        )}

        {servicePanels}
      </PanelBoard>
      </>)}

      {prev && next && (
        <nav aria-label={ui.more} className="mt-3 sm:mt-4">
          <PanelBoard cols="lg:grid-cols-2" washed={false}>
            {/* Panel takes an icon component, not a class, so RTL swaps the arrows instead of flipping them. */}
            <Panel icon={loc ? ArrowRight : ArrowLeft} label={ui.prev} href={`${base}/${prev.slug}`} headingLevel="p">
              <span className="font-display text-lg font-semibold text-fg">{clientOf(prev)}</span>
            </Panel>
            <Panel icon={loc ? ArrowLeft : ArrowRight} label={ui.nextStudy} href={`${base}/${next.slug}`} headingLevel="p">
              <span className="font-display text-lg font-semibold text-fg">{clientOf(next)}</span>
            </Panel>
          </PanelBoard>
        </nav>
      )}
    </>
  );
}

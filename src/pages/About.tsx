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

const FOCUS = [
  "Start with how customers find you, enquire and get a reply.",
  "Agree on the smallest build that fixes the problem.",
  "Test the complete workflow before it goes live.",
  "Hand over the code, accounts and documentation your team needs.",
];

/** Sample projects: point each at a case study in content.ts. */
const PROJECTS = [
  {
    slug: "sample-website-redesign",
    title: "Example Bakery (sample)",
    work: "Replace with one sentence on what you built and what changed.",
  },
  {
    slug: "sample-booking-automation",
    title: "Sample Clinic (sample)",
    work: "Replace with one sentence on what you connected and the time it saved.",
  },
];

export default function About() {
  useHomeMotion();
  return (
    <>
      <BigHead
        crumb="About"
        centred
        title={<>Hi, I’m {SITE.name}</>}
        lede={`${SITE.tagline}, based in ${SITE.location}. Replace this with two sentences about who you help and how you work.`}
        media={
          <canvas
            className="about-portrait"
            data-particle-portrait
            data-src={SHELL_IDENTITY.portrait}
            role="img"
            aria-label={`${SITE.name}, ${SITE.tagline}`}
          />
        }
      >
        <span className="about-meta">
          <UserRoundCheck size={14} strokeWidth={2.2} aria-hidden />
          {SITE.tagline}
        </span>
        <span className="about-meta">
          <MapPin size={14} strokeWidth={2.2} aria-hidden />
          {SHELL_IDENTITY.location} · On-site or remote
        </span>
        <div className="about-actions">
          <PrimaryAction href="/contact">Book a free audit</PrimaryAction>
        </div>
      </BigHead>

      <section aria-labelledby="engineering-skills" className="about-rows">
        <h2 id="engineering-skills" className="sr-only">Skills and tools</h2>
        <ol>
          {engineeringSkills.map(({ title, tools }, i) => (
            <li key={title}>
              <details>
                <summary>
                  <span className="about-rows__title">{title}</span>
                  <span className="about-rows__num">{String(i + 1).padStart(2, "0")}</span>
                </summary>
                <p>{tools}</p>
              </details>
            </li>
          ))}
        </ol>
        <p className="about-rows__note">
          Examples: <a className="underline" href="/case-studies/sample-website-redesign">a website redesign</a> and <a className="underline" href="/case-studies/sample-booking-automation">a booking automation</a> (both samples).
        </p>
      </section>

      <AboutIntro />

      <section id="availability" aria-labelledby="availability-title" className="my-4 scroll-mt-24 rounded-card border border-line bg-panel p-4 shadow-card sm:p-5">
        <h2 id="availability-title" className="font-display text-xl font-semibold text-fg">Availability</h2>
        <p className="mt-2 text-fg-soft">Replace this with when you are available and whether you work on-site, remote or both.</p>
        <div className="mt-3">
          <GhostAction href={`mailto:${CONTACT.email}`}>Email me</GhostAction>
        </div>
      </section>

      <TabbedViews
        className="mt-3 board:mt-2"
        label={`About ${SITE.name}`}
        views={[
          {
            id: "recent-work",
            label: "Projects & results",
            content: (
              <ul className="grid gap-2 sm:grid-cols-2">
                {PROJECTS.map(({ slug, title, work }) => (
                  <li key={slug} className="rounded-card border border-line bg-panel p-3 text-[0.9rem] text-fg-soft shadow-card">
                    <a href={`/case-studies/${slug}`} className="inline-flex items-center gap-1.5 rounded py-1 font-bold text-accent-deep underline underline-offset-4">
                      {title} <ArrowUpRight size={14} aria-hidden />
                    </a>
                    <p className="mt-1 leading-snug">{work}</p>
                  </li>
                ))}
              </ul>
            ),
          },
          {
            id: "how-i-work",
            label: "How I work",
            content: (
              <div className="max-w-[92ch] space-y-2 text-[0.95rem] leading-snug text-fg-soft">
                <p>Replace this with how a project starts and who works on it.</p>
                <p>Replace this with how you measure results and report them.</p>
              </div>
            ),
          },
          {
            id: "my-approach",
            label: "My approach",
            content: (
              <ul className="grid gap-2 sm:grid-cols-2 board:grid-cols-4">
                {FOCUS.map((item) => (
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
            label: "Why I do it",
            content: (
              <p className="max-w-[60ch] rounded-card border border-line bg-panel p-4 font-display text-[1.05rem] italic leading-snug text-fg shadow-card">
                Replace this with one sentence on why you do this work.
              </p>
            ),
          },
        ]}
      />
      <SiteClose cta="about_closing" />
    </>
  );
}

import { m } from "framer-motion";
import {
  Bot,
  Code2,
  LineChart,
  MessageCircle,
  PanelsTopLeft,
  ScanSearch,
  ShoppingBag,
  Target,
  Workflow,
  CalendarCheck,
  CloudUpload,
  Megaphone,
  type LucideIcon,
} from "lucide-react";
import AboutFigure from "./AboutFigure";
import { fadeUp, stagger } from "../../lib/motion";
import { ABOUT_INTRO_AR } from "../../data/pagesAr";

/**
 * The disciplines, each pointing at the service page that covers it, so the
 * list is a route into the site rather than a decorative résumé. Four glyphs
 * each keeps the icon column a constant width. The tool names are displayed
 * as text so visitors can see what each service covers.
 */
const DISCIPLINES: {
  title: string;
  tools: string;
  href: string;
  icons: LucideIcon[];
}[] = [
  {
    title: "Websites",
    tools: "Design, build, contact forms and a WhatsApp button",
    href: "/website-design",
    icons: [Code2, PanelsTopLeft, CloudUpload, ShoppingBag],
  },
  {
    title: "SEO",
    tools: "Technical fixes, service pages, Search Console and GA4",
    href: "/seo",
    icons: [ScanSearch, LineChart, Target, Megaphone],
  },
  {
    title: "Automation",
    tools: "Forms, booking tools, a CRM and WhatsApp",
    href: "/automation",
    icons: [Bot, Workflow, MessageCircle, CalendarCheck],
  },
];

/**
 * The About page's opening card.
 *
 * One surface, not two: the card carries a single left-to-right gradient from
 * white into the pale blue, and the figure sits on the blue end with no rule
 * between them. An internal divider there would cut the card in half and lose
 * the "one panel" read the layout depends on.
 */
export default function AboutIntro({ locale = "en" }: { locale?: "en" | "ar" } = {}) {
  const ar = locale === "ar";
  // Arabic keeps the English order, so each discipline keeps its icons by index.
  const disciplines = ar
    ? ABOUT_INTRO_AR.disciplines.map((d, i) => ({ ...d, icons: DISCIPLINES[i]!.icons }))
    : DISCIPLINES;
  return (
    <m.section
      variants={stagger}
      initial="hidden"
      animate="show"
      aria-label={ar ? ABOUT_INTRO_AR.aria : "Introduction"}
      className="relative overflow-hidden rounded-[1.75rem] border border-line shadow-card"
      style={{
        background:
          "linear-gradient(102deg, rgb(var(--c-panel)) 0%, rgb(var(--c-panel)) 42%, rgb(var(--c-wash) / 0.5) 74%, rgb(var(--c-wash-strong) / 0.7) 100%)",
      }}
    >
      <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,0.92fr)]">
        {/* ---- the words ----
            `min-w-0`: a grid item defaults to `min-width: auto`, so a long
            unbroken string inside would size the column and overflow the card
            on a phone. */}
        <div className="order-2 min-w-0 p-5 sm:p-6 lg:order-1 lg:py-5 lg:pe-4 lg:ps-8 board:py-3.5">
          <m.p
            variants={fadeUp}
            className="max-w-[44ch] font-display text-[1.4rem] font-extrabold leading-[1.25] tracking-tight text-fg sm:text-[1.65rem]"
          >
            {ar ? ABOUT_INTRO_AR.headline : "Development, search and enquiry tracking in one project"}
          </m.p>

          <m.p
            variants={fadeUp}
            className="mt-3 max-w-[52ch] text-[0.95rem] leading-snug text-fg-soft board:mt-2"
          >
            {ar
              ? ABOUT_INTRO_AR.body
              : "A website enquiry is only useful if someone follows up. I connect the pages people find in search to the forms, WhatsApp and CRM your team uses to respond."}
          </m.p>

          <m.ul variants={fadeUp} className="mt-4 grid gap-2 sm:grid-cols-2 board:mt-3">
            {disciplines.map((item) => (
              <li key={item.title}>
                <a
                  href={item.href}
                  className="group flex flex-col gap-1.5 rounded-xl border border-line bg-panel/70 px-3 py-2 transition duration-300 ease-smooth hover:border-accent/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-panel"
                >
                  <span aria-hidden className="flex gap-1">
                    {item.icons.map((Glyph, g) => (
                      <span
                        key={g}
                        className="grid h-7 w-7 place-items-center rounded-[0.5rem] border border-line bg-panel text-accent shadow-pill transition duration-300 ease-smooth group-hover:-translate-y-0.5"
                        style={{ transitionDelay: `${g * 40}ms` }}
                      >
                        <Glyph size={14} strokeWidth={2.2} aria-hidden />
                      </span>
                    ))}
                  </span>
                  <span className="text-[0.9rem] font-bold leading-tight text-fg transition-colors group-hover:text-accent-deep">
                    {item.title}
                  </span>
                  <span className="text-xs leading-relaxed text-fg-soft">{item.tools}</span>
                </a>
              </li>
            ))}
          </m.ul>
        </div>

        {/* ---- the figure, bleeding to the card's bottom edge ---- */}
        <div className="order-1 min-h-[15rem] px-5 pt-6 lg:order-2 lg:min-h-0 lg:px-0 lg:pt-8">
          <AboutFigure />
        </div>
      </div>
    </m.section>
  );
}

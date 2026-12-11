import { ArrowUpRight, ChevronDown, Languages } from "lucide-react";
import { SHELL_IDENTITY, SHELL_NAV, isNavActive, navLabel, navTarget } from "../../data/shell";
import type { ShellNavItem } from "../../data/shell";
import { AR_CHROME } from "../../data/servicePagesAr";
import ThemeToggle from "../ui/ThemeToggle";

interface HomeNavProps {
  /** Current path, for the active nav state. */
  path: string;
  /** The same page in the other language. */
  lang: { href: string; label: string };
  locale?: "en" | "ar";
}


const pick = (href: string) => SHELL_NAV.find((item) => item.href === href)!;
/**
 * The pill's own short list. Pricing and Contact are left to the two buttons and the pages
 * themselves; Insights appears as "Resources" and the AI Lab as "Tools" with a FREE tag.
 */
const PILL_NAV: (ShellNavItem & { tag?: string })[] = [
  pick("/"),
  { ...pick("/about"), matches: ["/about"] },
  pick("/services"),
  { label: "Resources", labelAr: "مقالات", href: "/insights", hrefAr: "/ar/insights", icon: pick("/about").icon, matches: ["/insights", "/ar/insights"] },
];

/**
 * The site header on desktop: a floating pill centred at the top of the full-width page
 * (2026 redesign; it replaced the profile sidebar). Phones keep MobileNav and the tab bar.
 * Reads navFor (data/shell.ts) like MobileNav does, so the two cannot drift.
 */
export default function HomeNav({ path, lang, locale = "en" }: HomeNavProps) {
  const ar = locale === "ar";
  return (
    <header className="home-nav">
      <nav className="home-nav__bar" aria-label={ar ? "التنقل الرئيسي" : "Primary"}>
        <a
          className="home-nav__brand"
          href={"/"}
          aria-label={ar ? AR_CHROME.homeAria : `${SHELL_IDENTITY.name}, home`}
        >
          {/* One mark per theme; CSS shows the one that matches (no flash, works before JS). */}
          <img className="logo-night" src="/brand/icon/icon-bare.svg" width={30} height={30} alt="" />
          {/* fetchPriority low: React then emits no <link rel=preload> for it; dark is the default theme. */}
          <img className="logo-sand" src="/brand/icon/icon-sand.svg" width={30} height={30} alt="" fetchPriority="low" />
        </a>
        <ul className="home-nav__links">
          {PILL_NAV.map((item: ShellNavItem & { tag?: string }) => (
            <li key={item.href} className={item.tag && !ar ? "home-nav__has-menu" : undefined}>
              <a href={navTarget(item, locale)} aria-current={isNavActive(item, path) ? "page" : undefined}>
                {navLabel(item, locale, true)}
                {item.tag && !ar && <sup className="home-nav__tag">{item.tag}</sup>}
                {item.tag && !ar && <ChevronDown className="home-nav__chev" size={13} aria-hidden />}
              </a>
            </li>
          ))}
        </ul>
        <a className="home-nav__lang" href={lang.href} lang={ar ? "en" : "ar"} aria-label={lang.label}>
          <Languages size={16} aria-hidden />
        </a>
        <ThemeToggle className="home-nav__theme" />
        <a className="home-nav__cta" href={ar ? "/ar/contact" : "/contact"} data-cta="nav_audit">
          {ar ? "تدقيق مجاني" : "Free audit"}
          <ArrowUpRight size={15} aria-hidden />
        </a>
      </nav>
    </header>
  );
}

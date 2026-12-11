import type { ReactNode } from "react";
import CanvasLines from "./CanvasLines";
import MeshBackground from "./MeshBackground";
import MobileNav from "./MobileNav";
import HomeNav from "../home/HomeNav";
import "../../styles/home.css";

interface ShellLayoutProps {
  children: ReactNode;
  path: string;
  /** The same page in the other language, for the EN/AR switch. */
  lang: { href: string; label: string };
  locale?: "en" | "ar";
  /** The page lays out its own full-width sections (the home page). */
  bleed?: boolean;
}

/**
 * Page frame: the still background behind everything, the floating pill nav on desktop (or the
 * mobile bar), and the content below it. Since the 2026 redesign there is no profile sidebar:
 * pages sit in one centred column, and the home page runs edge to edge (`bleed`).
 *
 * `min-w-0` on the content column is load-bearing — without it a wide child
 * (a table, a code block, the tools strip) would put the whole page into horizontal overflow.
 */
export default function ShellLayout({ children, path, lang, locale = "en", bleed = false }: ShellLayoutProps) {
  return (
    <>
      <MeshBackground />
      {!bleed && <CanvasLines />}

      <MobileNav path={path} lang={lang} locale={locale} />
      <HomeNav path={path} lang={lang} locale={locale} />
      {bleed ? (
        children
      ) : (
        <div className="shell-column mx-auto w-full min-w-0 px-4 pb-6 pt-6 sm:px-6 lg:px-8 lg:pt-[104px]">{children}</div>
      )}
    </>
  );
}

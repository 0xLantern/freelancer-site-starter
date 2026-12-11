import type { ReactNode } from "react";
import "../../styles/home.css";
import Label from "./Label";

interface BigHeadProps {
  /** Breadcrumb label for this page; "Home" is always the first crumb. */
  crumb: string;
  /** Label above the title, in English and Arabic. */
  label?: { en: string; ar: string };
  title: ReactNode;
  lede?: ReactNode;
  /** Buttons, meta lines or a search field under the lede. */
  children?: ReactNode;
  /** Centre the head (the About page). */
  centred?: boolean;
  /** Rendered between the crumbs and the title (the About portrait). */
  media?: ReactNode;
  /** The first crumb; Arabic pages pass { label: "الرئيسية", href: "/ar" }. */
  home?: { label: string; href: string };
}

/** Page head for the main inner pages: crumbs, a bilingual label and one large display title. */
export default function BigHead({
  crumb,
  label,
  title,
  lede,
  children,
  centred = false,
  media,
  home = { label: "Home", href: "/" },
}: BigHeadProps) {
  return (
    <header id="top" className={`big-head${centred ? " big-head--centred" : ""}`}>
      <nav className="big-head__crumbs" aria-label="Breadcrumb">
        <a href={home.href}>{home.label}</a>
        <span aria-hidden>/</span>
        <span aria-current="page">{crumb}</span>
      </nav>
      {media}
      {label && <Label en={label.en} ar={label.ar} />}
      <h1 className="big-head__title">{title}</h1>
      {lede && <p className="big-head__lede">{lede}</p>}
      {children && <div className="big-head__extra">{children}</div>}
    </header>
  );
}

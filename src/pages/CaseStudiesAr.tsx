import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { CASE_STUDIES, CASE_STUDY_FILTERS } from "../data/content";
import { CASE_STUDIES_PAGE_AR } from "../data/pagesAr";
import ProjectPreviewAr from "../components/home/ProjectPreviewAr";
import PageHeader from "../components/page/PageHeader";
import { GhostAction, PrimaryAction } from "../components/page/PageActions";
import { track } from "../lib/analytics";
import "../styles/portfolio.css";

/** `/ar/case-studies`: CaseStudies in Arabic. Same filters over the English `category`. */
export default function CaseStudiesAr() {
  const t = CASE_STUDIES_PAGE_AR;
  const [filter, setFilter] = useState("all");
  const active = CASE_STUDY_FILTERS.find((f) => f.id === filter);
  const shown = active ? CASE_STUDIES.filter((c) => active.match.test(c.category)) : CASE_STUDIES;
  const options = [
    { id: "all", count: CASE_STUDIES.length },
    ...CASE_STUDY_FILTERS.map((f) => ({ id: f.id, count: CASE_STUDIES.filter((c) => f.match.test(c.category)).length })).filter(
      (f) => f.count > 0,
    ),
  ];
  const pick = (id: string) => {
    setFilter(id);
    track("case_study_filter", { filter: id, locale: "ar" });
  };
  return (
    <>
      <PageHeader
        eyebrow={t.header.eyebrow}
        title={<>{t.header.title}</>}
        lede={t.header.lede}
        titleClass="text-3xl leading-[1.45] sm:text-4xl"
        actions={
          <>
            <PrimaryAction href="/ar/contact">{t.header.cta}</PrimaryAction>
            <GhostAction href="/ar" icon={<ArrowRight size={15} strokeWidth={2.2} aria-hidden />}>
              {t.header.home}
            </GhostAction>
          </>
        }
      />

      <section aria-labelledby="case-studies-title">
        <h2 id="case-studies-title" className="mb-4 text-2xl font-bold">
          {t.title}
        </h2>
        <div role="group" aria-label={t.filterAria} className="mb-6 flex flex-wrap items-center gap-2">
          {options.map((o) => (
            <button
              key={o.id}
              type="button"
              aria-pressed={filter === o.id}
              onClick={() => pick(o.id)}
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas ${
                filter === o.id
                  ? "border-navy bg-navy text-fg-onSolid"
                  : "border-line bg-panel text-fg-soft hover:border-accent/40 hover:text-accent-deep"
              }`}
            >
              {t.filters[o.id]}
              <span className="font-technical text-xs opacity-70">{o.count}</span>
            </button>
          ))}
          <span aria-live="polite" className="sr-only">
            {t.showing(shown.length, CASE_STUDIES.length)}
          </span>
        </div>
        <div className="selected-work-grid">
          {shown.map((c) => (
            <ProjectPreviewAr key={c.slug} slug={c.slug} />
          ))}
        </div>
      </section>

      <p className="mt-6 text-[0.8rem] text-fg-faint">{t.nda}</p>
    </>
  );
}

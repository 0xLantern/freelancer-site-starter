import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { CASE_STUDIES, CASE_STUDY_FILTERS } from "../data/content";
import CaseStudyCard from "../components/CaseStudyCard";
import PageHeader from "../components/page/PageHeader";
import ProjectShowcase from "../components/showcase/ProjectShowcase";
import { GhostAction, PrimaryAction } from "../components/page/PageActions";
import { track } from "../lib/analytics";

const FILTERS = CASE_STUDY_FILTERS;

export default function CaseStudies() {
  const [filter, setFilter] = useState("all");
  const active = FILTERS.find((f) => f.id === filter);
  const shown = active ? CASE_STUDIES.filter((c) => active.match.test(c.category)) : CASE_STUDIES;
  const options = [
    { id: "all", label: "All", count: CASE_STUDIES.length },
    ...FILTERS.map((f) => ({ ...f, count: CASE_STUDIES.filter((c) => f.match.test(c.category)).length })).filter(
      (f) => f.count > 0,
    ),
  ];
  const pick = (id: string) => {
    setFilter(id);
    track("case_study_filter", { filter: id });
  };
  return (
    <>
      <PageHeader
        eyebrow="Projects"
        title={<>Selected work.</>}
        lede="A closer look at recent projects: the problem, what was built and what changed."
        actions={
          <>
            <PrimaryAction href="/contact">Book a free audit</PrimaryAction>
            <GhostAction href="/" icon={<ArrowLeft size={15} strokeWidth={2.2} aria-hidden />}>
              Home
            </GhostAction>
          </>
        }
      />

      <section aria-labelledby="case-studies-title">
      <h2 id="case-studies-title" className="mb-4 text-2xl font-bold">The problem, the build and the result.</h2>
      <div role="group" aria-label="Filter case studies" className="mb-6 flex flex-wrap items-center gap-2">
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
            {o.label}
            <span className="font-technical text-xs opacity-70">{o.count}</span>
          </button>
        ))}
        <span aria-live="polite" className="sr-only">
          Showing {shown.length} of {CASE_STUDIES.length} case studies
        </span>
      </div>
      <div className="selected-work-grid">
        {shown.map((c) => (
          <CaseStudyCard key={c.client} c={c} compact />
        ))}
      </div>
      </section>

      <ProjectShowcase className="mt-12" />

      <p className="mt-3 text-[0.8rem] text-fg-faint">
        Some client work is under NDA and not shown here. Ask in your audit.
      </p>

    </>
  );
}

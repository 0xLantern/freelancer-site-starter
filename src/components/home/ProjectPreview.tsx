import { ArrowUpRight, Check, Layers3 } from "lucide-react";
import type { CaseStudy } from "../../data/content";
import "../../styles/portfolio.css";

/** A diagram is labelled as such; client marks never stand in for screenshots. */
const VISUAL_LABELS = {
  screen: "Published website",
  screenAlt: (client: string) => `${client}: screenshot of the published website`,
  journey: "Documented enquiry journey",
  stats: "Published campaign results",
  system: "Delivered system · overview",
};

export function ProjectVisual({
  study,
  eager = false,
  detail = false,
  labels = VISUAL_LABELS,
}: {
  study: CaseStudy;
  eager?: boolean;
  detail?: boolean;
  /** Caption and alt text; the Arabic case-study page passes its own. */
  labels?: typeof VISUAL_LABELS;
}) {
  const screenshot = study.image?.startsWith("/work/")
    ? study.image
    : undefined;
  if (screenshot)
    return (
      <figure className="project-visual project-visual--screen" data-cs-visual={study.slug} style={detail ? { viewTransitionName: "cs-visual" } : undefined}>
        <img
          src={screenshot}
          srcSet={
            detail && /web-\d+-thumb/.test(screenshot)
              ? `${screenshot} 800w, ${screenshot.replace("-thumb.webp", ".webp")} 1600w`
              : undefined
          }
          sizes={
            detail
              ? "(min-width: 1180px) 70vw, 95vw"
              : "(min-width: 1180px) 30vw, (min-width: 640px) 45vw, 95vw"
          }
          width={800}
          height={500}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          alt={labels.screenAlt(study.client)}
        />
        <figcaption>{labels.screen} · {study.client}</figcaption>
      </figure>
    );
  const steps =
    study.journey?.map((step) => step.title) ??
    study.outcomes?.map((step) => step.title) ??
    study.scope?.slice(0, 3) ??
    study.stats?.slice(0, 3).map((stat) => `${stat.value} ${stat.label}`) ??
    [];
  return (
    <figure className="project-visual project-visual--diagram" data-cs-visual={study.slug} style={detail ? { viewTransitionName: "cs-visual" } : undefined}>
      <figcaption>
        {study.journey
          ? labels.journey
          : study.stats
            ? labels.stats
            : labels.system}
      </figcaption>
      <ol>
        {steps.map((step, i) => (
          <li key={step}>
            <span>
              {i === steps.length - 1 ? (
                <Check size={17} aria-hidden />
              ) : (
                <Layers3 size={17} aria-hidden />
              )}
            </span>
            {step}
          </li>
        ))}
      </ol>
    </figure>
  );
}

export default function ProjectPreview({ study }: { study: CaseStudy }) {
  return (
    <article className="project-preview">
      <ProjectVisual study={study} />
      <div className="project-preview-body">
        <p className="portfolio-eyebrow">{study.category}</p>
        <h3>
          <a href={`/case-studies/${study.slug}`}>{study.client}</a>
        </h3>
        <p className="project-location">{study.location}</p>
        <p>{study.takeaway}</p>
        <p className="project-role">
          <strong>My work</strong>{" "}
          {study.scope?.slice(0, 2).join(" · ") ?? study.category}
        </p>
        <a
          href={`/case-studies/${study.slug}`}
          data-cta="selected_work"
          className="portfolio-link"
        >
          Read the case study
          <ArrowUpRight size={17} aria-hidden />
          <span className="sr-only">: {study.client}</span>
        </a>
        {study.statsNote && (
          <p className="project-evidence-note">{study.statsNote}</p>
        )}
      </div>
    </article>
  );
}

import { ArrowUpRight, Check, Layers3 } from "lucide-react";
import { CASE_STUDIES } from "../../data/content";
import { PROOF_AR, PROOF_UI_AR, RESULTS_STRIP_AR } from "../../data/homeAr";

/**
 * ProjectPreview in Arabic: the client's own screenshot when there is one,
 * else the Arabic step diagram when PROOF_AR has one, else no visual.
 * Used by the Arabic home and /ar/case-studies.
 */
export default function ProjectPreviewAr({ slug }: { slug: string }) {
  const s = CASE_STUDIES.find((item) => item.slug === slug);
  const line = RESULTS_STRIP_AR.find((r) => r.slug === slug);
  if (!s || !line) throw new Error(`ProjectPreviewAr: unknown case study ${slug}`);
  const ar = PROOF_AR[slug];
  const screenshot = s.image?.startsWith("/work/") ? s.image : undefined;
  return (
    <article className="project-preview">
      {screenshot ? (
        <figure className="project-visual project-visual--screen">
          <img src={screenshot} width={800} height={500} loading="lazy" decoding="async" alt={`${line.client}: لقطة من الموقع المنشور`} />
          <figcaption>{ar ? `${ar.caption} · ${line.client}` : line.client}</figcaption>
        </figure>
      ) : ar ? (
        <figure className="project-visual project-visual--diagram">
          <figcaption>{ar.caption}</figcaption>
          <ol>
            {ar.steps.map((step, i) => (
              <li key={step}>
                <span>{i === ar.steps.length - 1 ? <Check size={17} aria-hidden /> : <Layers3 size={17} aria-hidden />}</span>
                {step}
              </li>
            ))}
          </ol>
        </figure>
      ) : null}
      <div className="project-preview-body">
        <p className="portfolio-eyebrow">{line.category}</p>
        <h3>
          <a href={`/ar/case-studies/${slug}`}>{line.client}</a>
        </h3>
        {ar && <p className="project-location">{ar.location}</p>}
        <p>{line.takeaway}</p>
        {ar && (
          <p className="project-role">
            <strong>{PROOF_UI_AR.myWork}</strong> {ar.role}
          </p>
        )}
        <a href={`/ar/case-studies/${slug}`} data-cta="selected_work" className="portfolio-link">
          {PROOF_UI_AR.read}
          <ArrowUpRight size={17} aria-hidden className="rtl-flip" />
        </a>
      </div>
    </article>
  );
}

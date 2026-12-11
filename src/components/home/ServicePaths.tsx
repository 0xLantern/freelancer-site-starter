import { ArrowRight, Globe2, Layers3, Workflow } from "lucide-react";
import { SERVICE_PATHS } from "../../data/portfolioExperience";
import "../../styles/portfolio.css";

const ICONS = [Globe2, Layers3, Workflow];

export default function ServicePaths() {
  return (
    <div className="service-paths">
      {SERVICE_PATHS.map((path, i) => {
        const Icon = ICONS[i]!;
        return (
          <article
            key={path.id}
            className="service-path"
            id={`service-${path.id}`}
          >
            <Icon size={27} aria-hidden className="text-accent-deep" />
            <p className="path-question">“{path.question}”</p>
            <h3>{path.title}</h3>
            <p>{path.body}</p>
            <p className="path-includes">{path.includes}</p>
            <a href={path.priceHref} className="portfolio-link path-price">
              {path.price}
            </a>
            <ul className="path-links">
              {path.links.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    data-cta="service_path"
                    className="portfolio-link"
                  >
                    {link.label}
                    <ArrowRight size={16} aria-hidden />
                  </a>
                </li>
              ))}
            </ul>
            <a
              href={`/case-studies/${path.proof.slug}`}
              className="path-proof portfolio-link"
            >
              See the work: {path.proof.client}
              <ArrowRight size={16} aria-hidden />
            </a>
          </article>
        );
      })}
    </div>
  );
}

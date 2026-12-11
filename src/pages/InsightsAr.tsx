import { ArrowLeft } from "lucide-react";
import { INSIGHTS_AR, formatDateAr } from "../data/insightsAr";
import { INSIGHTS_PAGE_AR } from "../data/pagesAr";
import BigHead from "../components/site/BigHead";
import SiteClose from "../components/site/SiteClose";
import { useHomeMotion } from "../motion/useMotion";

/** `/ar/insights`: the translated posts in Insights' card grid, plus a link to the English hub for the rest. */
export default function InsightsAr() {
  useHomeMotion();
  const t = INSIGHTS_PAGE_AR;
  return (
    <>
      <BigHead
        crumb={t.crumb}
        home={{ label: "الرئيسية", href: "/ar" }}
        label={{ en: "Resources", ar: "مقالات" }}
        title={<>{t.title}</>}
        lede={t.lede}
      />

      <div className="res-shell">
        <aside className="res-rail" aria-label={t.railAria}>
          <span className="res-rail__item" aria-current="true">
            {t.rail} <span className="res-rail__count">{INSIGHTS_AR.length}</span>
          </span>
        </aside>
        <section aria-label={t.rail} className="min-w-0">
          <p className="res-intro">
            {t.intro}{" "}
            <a href="/insights" lang="en" className="font-semibold text-accent-deep underline decoration-accent/40 underline-offset-4">
              {t.english}
            </a>
          </p>
          <ul className="res-grid" role="list">
            {INSIGHTS_AR.map((post) => (
              <li key={post.slug}>
                <a className="res-card" href={`/ar/insights/${post.slug}`}>
                  <h2 className="res-card__title">{post.title}</h2>
                  <p className="res-card__text">{post.description}</p>
                  <span className="res-card__foot">
                    <span>
                      {formatDateAr(post.date)} · {t.minutes(post.readingMinutes)}
                    </span>
                    <span className="res-card__go">
                      {t.read} <ArrowLeft size={14} aria-hidden />
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <SiteClose cta="insights_closing" locale="ar" />
    </>
  );
}

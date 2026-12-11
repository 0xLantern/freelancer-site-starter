import { ArrowLeft, Check } from "lucide-react";
import { type InsightPost as Post, formatDate } from "../data/insights";
import { INSIGHTS } from "../data/insights";
import { useEffect, useState } from "react";
import { getServicePage } from "../data/servicePages";
import { CASE_STUDIES } from "../data/content";
import PageHeader from "../components/page/PageHeader";
import ReadingProgress from "../components/fx/ReadingProgress";
import { GhostAction, PrimaryAction, ShareAction } from "../components/page/PageActions";

/** Every English string on the post page, so InsightPostAr can pass its own. */
export const INSIGHT_UI = {
  eyebrow: "Insights",
  updated: "Updated",
  minRead: (n: number) => `${n} min read`,
  allInsights: "All insights",
  onThisPage: "On this page",
  workedExample: "Worked example",
  caseStudyLabel: (client: string, category: string) => `${client}: ${category.toLowerCase()} case study`,
  starterTitle: "Need a one-page website?",
  starterCta: "See the fixed-price Starter",
  auditTitle: "Want this mapped for your business?",
  auditCta: "Book your free audit",
  sources: "Sources",
  related: "Related services",
  keepReading: "Keep reading",
};
export type InsightUi = typeof INSIGHT_UI;

/** Where the page's links go and which posts it can suggest, per language. */
export type InsightLocale = {
  ui: InsightUi;
  base: string;
  about: string;
  contact: string;
  starter: string;
  pool: Post[];
  date: (iso: string) => string;
  service: (slug: string) => { label: string; href: string } | undefined;
  caseStudy: (slug: string) => { href: string; client: string; category: string; summary: string } | undefined;
};

const EN: InsightLocale = {
  ui: INSIGHT_UI,
  base: "/insights",
  about: "/about",
  contact: "/contact",
  starter: "/pricing",
  pool: INSIGHTS,
  date: formatDate,
  service: (slug) => {
    const s = getServicePage(slug);
    return s && { label: s.navLabel, href: `/${s.slug}` };
  },
  caseStudy: (slug) => {
    const c = CASE_STUDIES.find((item) => item.slug === slug);
    return c && { href: `/case-studies/${c.slug}`, client: c.client, category: c.category, summary: c.summary };
  },
};

/** Anchor ids for a post's section headings, by block index, unique within the post. */
function headingIds(blocks: Post["body"]): Record<number, string> {
  const ids: Record<number, string> = {};
  const seen = new Set<string>();
  blocks.forEach((b, i) => {
    if (b.type !== "h2") return;
    const base = b.text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "section";
    let id = base;
    for (let n = 2; seen.has(id); n++) id = `${base}-${n}`;
    seen.add(id);
    ids[i] = id;
  });
  return ids;
}

/**
 * Jump links to the post's sections, shown when there are three or more. The
 * section being read is marked (`aria-current`) as the reader scrolls.
 */
function OnThisPage({ blocks, label }: { blocks: Post["body"]; label: string }) {
  const ids = headingIds(blocks);
  const heads = blocks.flatMap((b, i) => (b.type === "h2" ? [{ id: ids[i], text: b.text }] : []));
  const [current, setCurrent] = useState<string | null>(null);
  const key = heads.map((h) => h.id).join("|");
  useEffect(() => {
    const els = key
      .split("|")
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (!els.length || typeof IntersectionObserver === "undefined") return;
    // A heading counts as current once it is in the top third of the window.
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setCurrent(e.target.id);
      },
      { rootMargin: "0px 0px -66% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [key]);
  if (heads.length < 3) return null;
  return (
    <nav aria-labelledby="on-this-page" className="mb-10 rounded-card border border-line bg-canvas-sunk/40 p-5">
      <p id="on-this-page" className="font-technical text-[0.62rem] font-bold uppercase tracking-[0.16em] text-accent-deep">
        {label}
      </p>
      <ol className="mt-3 space-y-1">
        {heads.map((h) => (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              aria-current={current === h.id ? "location" : undefined}
              className={`block rounded border-s-2 py-1 ps-3 text-[15px] leading-snug transition-colors hover:text-accent-deep ${
                current === h.id ? "border-accent font-semibold text-fg" : "border-transparent text-fg-soft"
              }`}
            >
              {h.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function Body({ blocks }: { blocks: Post["body"] }) {
  const ids = headingIds(blocks);
  return (
    <div className="space-y-6">
      {blocks.map((b, i) => {
        if (b.type === "h2") {
          return (
            <h2 key={i} id={ids[i]} className="scroll-mt-24 pt-2 font-display text-2xl font-semibold text-fg sm:text-3xl">
              {b.text}
            </h2>
          );
        }
        if (b.type === "ul") {
          return (
            <ul key={i} className="space-y-2.5">
              {b.items.map((item) => (
                <li key={item} className="flex items-start gap-3 text-[17px] leading-relaxed text-muted">
                  <Check size={18} className="mt-1 shrink-0 text-gold" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          );
        }
        if (b.type === "quote") {
          return (
            <blockquote
              key={i}
              className="border-s-2 border-gold/50 ps-5 font-display text-xl italic text-cream-dim"
            >
              {b.text}
            </blockquote>
          );
        }
        return (
          <p key={i} className="text-[17px] leading-relaxed text-muted">
            {b.text}
          </p>
        );
      })}
    </div>
  );
}

export default function InsightPost({ post, loc = EN }: { post: Post; loc?: InsightLocale }) {
  const t = loc.ui;
  // The two posts sharing the most related services, newest first on a tie.
  const topics = new Set(post.relatedServices ?? []);
  const others = loc.pool.filter((p) => p.slug !== post.slug)
    .map((p) => ({ p, shared: (p.relatedServices ?? []).filter((s) => topics.has(s)).length }))
    .sort((a, b) => b.shared - a.shared || b.p.date.localeCompare(a.p.date))
    .slice(0, 2)
    .map(({ p }) => p);
  const example = post.caseStudy ? loc.caseStudy(post.caseStudy) : undefined;
  const related = (post.relatedServices ?? [])
    .map((slug) => loc.service(slug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <>
      <ReadingProgress />
      <article className="pb-12">
        <PageHeader
          eyebrow={t.eyebrow}
          title={post.title}
          meta={
            <>
              {/* The byline links to the page that actually describes the
                  author, which is the same entity the Article schema names by
                  @id. A name in plain text asserts authorship to a reader and
                  proves nothing to anyone. */}
              <a
                href={loc.about}
                rel="author"
                className="font-semibold text-accent-deep underline decoration-accent/40 underline-offset-4 transition hover:decoration-accent"
              >
                {post.author}
              </a>
              <span aria-hidden>·</span>
              {/* Machine-readable, so the date a crawler reads and the date a
                  person reads cannot drift apart. */}
              <time dateTime={post.date}>{loc.date(post.date)}</time>
              {post.updated && (
                <>
                  <span aria-hidden>·</span>
                  <span>
                    {t.updated} <time dateTime={post.updated}>{loc.date(post.updated)}</time>
                  </span>
                </>
              )}
              <span aria-hidden>·</span>
              <span>{t.minRead(post.readingMinutes)}</span>
            </>
          }
          actions={
            <>
              <GhostAction
                href={loc.base}
                icon={<ArrowLeft size={15} strokeWidth={2.2} aria-hidden className="rtl-flip" />}
              >
                {t.allInsights}
              </GhostAction>
              <ShareAction title={post.title} />
            </>
          }
        />

        <div className="rounded-panel bg-gradient-to-r from-canvas-sunk/30 via-wash/40 to-wash-strong/60 p-3 sm:p-4">
          <div className="rounded-card border border-line bg-panel p-5 shadow-card sm:p-8">
            <div className="max-w-prose">
            

            <OnThisPage blocks={post.body} label={t.onThisPage} />
            <Body blocks={post.body} />

            {example && (
              <div className="mt-10 rounded-card border border-line bg-canvas-sunk/40 p-6">
                <p className="font-technical text-[0.62rem] font-bold uppercase tracking-[0.16em] text-accent-deep">
                  {t.workedExample}
                </p>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">
                  <a
                    href={example.href}
                    className="font-semibold text-fg-soft underline decoration-accent/40 underline-offset-4 transition hover:text-accent-deep hover:decoration-accent"
                  >
                    {t.caseStudyLabel(example.client, example.category)}
                  </a>
                  {". "}
                  {example.summary}
                </p>
              </div>
            )}

            <div className="mt-10 rounded-card border border-accent/25 bg-accent/[0.07] p-6">
              <p className="font-display text-xl font-semibold text-fg">
                {post.starterAction ? t.starterTitle : t.auditTitle}
              </p>
              <div className="mt-4">
                {post.starterAction ? (
                  <PrimaryAction href={loc.starter}>{t.starterCta}</PrimaryAction>
                ) : (
                  <PrimaryAction href={loc.contact}>{t.auditCta}</PrimaryAction>
                )}
              </div>
            </div>

            {post.sources && post.sources.length > 0 && (
              <div className="mt-14">
                <h2 className="font-technical text-[0.62rem] font-bold uppercase tracking-[0.16em] text-accent-deep">
                  {t.sources}
                </h2>
                {/* Vendor documentation and pricing pages, so the third-party
                    claims above can be checked rather than taken on trust. */}
                <ul className="mt-4 space-y-3">
                  {post.sources.map((source) => {
                    const external = source.url.startsWith("http");
                    return (
                      <li key={source.url} className="text-[15px] leading-relaxed text-muted">
                        <a
                          href={source.url}
                          {...(external ? { target: "_blank", rel: "noopener" } : {})}
                          className="inline-block rounded py-0.5 font-semibold text-fg-soft underline decoration-accent/40 underline-offset-4 transition hover:text-accent-deep hover:decoration-accent"
                        >
                          {source.label}
                        </a>
                        {source.note && <span className="ms-2">{source.note}</span>}
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            {related.length > 0 && (
              <div className="mt-14">
                <h2 className="font-technical text-[0.62rem] font-bold uppercase tracking-[0.16em] text-accent-deep">
                  {t.related}
                </h2>
                <ul className="mt-4 space-y-3">
                  {related.map((s) => (
                    <li key={s.href}>
                      <a
                        href={s.href}
                        className="inline-block rounded py-0.5 text-fg-soft transition-colors hover:text-accent-deep"
                      >
                        {s.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {others.length > 0 && (
              <div className="mt-14">
                <h2 className="font-technical text-[0.62rem] font-bold uppercase tracking-[0.16em] text-accent-deep">
                  {t.keepReading}
                </h2>
                <ul className="mt-4 space-y-3">
                  {others.map((p) => (
                    <li key={p.slug}>
                      <a
                        href={`${loc.base}/${p.slug}`}
                        className="inline-block rounded py-0.5 text-fg-soft transition-colors hover:text-accent-deep"
                      >
                        {p.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            </div>
          </div>
        </div>
      </article>

    </>
  );
}

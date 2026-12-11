import { useState } from "react";
import { ArrowRight, Search } from "lucide-react";
import { INSIGHTS, formatDate } from "../data/insights";
import BigHead from "../components/site/BigHead";
import SiteClose from "../components/site/SiteClose";
import { useHomeMotion } from "../motion/useMotion";

/** Insights as a resources hub: a rail, a search box and a two-column grid of article cards. */
export default function Insights() {
  useHomeMotion();
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const posts = needle
    ? INSIGHTS.filter((post) => `${post.title} ${post.description}`.toLowerCase().includes(needle))
    : INSIGHTS;

  return (
    <>
      <BigHead
        crumb="Resources"
        label={{ en: "Resources", ar: "مقالات" }}
        title={<>Plain-English answers to real questions.</>}
        lede="Short, practical answers on websites, SEO and automation for small businesses."
      />

      <div className="res-shell">
        <aside className="res-rail" aria-label="Resource types">
          <span className="res-rail__item" aria-current="true">
            Articles <span className="res-rail__count">{INSIGHTS.length}</span>
          </span>
        </aside>
        <section aria-label="Articles" className="min-w-0">
          <p className="res-intro">
            Free to read, no sign-up. Each article answers one question a business owner has asked me.
          </p>
          <label className="res-search">
            <span className="sr-only">Search articles</span>
            <Search size={17} aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search articles, e.g. website cost"
            />
          </label>
          <p className="res-count" role="status">
            {posts.length} {posts.length === 1 ? "item" : "items"}
          </p>
          <ul className="res-grid" role="list">
            {posts.map((post) => (
              <li key={post.slug}>
                <a className="res-card" href={`/insights/${post.slug}`}>
                  <h2 className="res-card__title">{post.title}</h2>
                  <p className="res-card__text">{post.description}</p>
                  <span className="res-card__foot">
                    <span>
                      {formatDate(post.date)} · {post.readingMinutes} min
                    </span>
                    <span className="res-card__go">
                      Read <ArrowRight size={14} aria-hidden />
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
          {posts.length === 0 && <p className="res-intro">No article matches that search.</p>}
        </section>
      </div>

      <SiteClose cta="insights_closing" />
    </>
  );
}

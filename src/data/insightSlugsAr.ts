/**
 * Posts with an Arabic version at /ar/insights/<slug>. Kept apart from the post
 * bodies (insights.ts, insightsAr.ts), so the router can check a slug on every
 * page without loading any post.
 */
export const INSIGHT_SLUGS_AR = ["how-to-brief-a-freelancer"] as const;

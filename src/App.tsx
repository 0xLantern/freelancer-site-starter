import { lazy, Suspense } from "react";
import { LazyMotion, domAnimation, MotionConfig } from "framer-motion";
import ShellLayout from "./components/shell/ShellLayout";
import MobileTabBar from "./components/shell/MobileTabBar";
import ConsentBanner from "./components/ConsentBanner";
import PageTransition from "./components/fx/PageTransition";

// Route-level code splitting: each page ships as its own chunk, so a visitor
// only downloads the JS for the route they're on. The streaming prerender
// (entry-server) resolves these before writing HTML, so SEO is unaffected.
const Home = lazy(() => import("./pages/Home"));
const Services = lazy(() => import("./pages/Services"));
const ContactPage = lazy(() => import("./pages/ContactPage"));
const ServicePage = lazy(() => import("./pages/ServicePage"));
const CaseStudies = lazy(() => import("./pages/CaseStudies"));
const CaseStudyPage = lazy(() => import("./pages/CaseStudyPage"));
const About = lazy(() => import("./pages/About"));
const Insights = lazy(() => import("./pages/Insights"));
const ServicePageAr = lazy(() => import("./pages/ServicePageAr"));
const CaseStudyPageAr = lazy(() => import("./pages/CaseStudyPageAr"));
const InsightPostAr = lazy(() => import("./pages/InsightPostAr"));
const HomeAr = lazy(() => import("./pages/HomeAr"));
const AR_PAGES = {
  contact: lazy(() => import("./pages/ContactAr")),
  pricing: lazy(() => import("./pages/PricingAr")),
  about: lazy(() => import("./pages/AboutAr")),
  services: lazy(() => import("./pages/ServicesAr")),
  "case-studies": lazy(() => import("./pages/CaseStudiesAr")),
  insights: lazy(() => import("./pages/InsightsAr")),
};
// Kept local rather than importing pagesAr, which would put all the Arabic copy in the main bundle.
const isArPage = (slug: string): slug is keyof typeof AR_PAGES => Object.hasOwn(AR_PAGES, slug);
const NotFound = lazy(() => import("./pages/NotFound"));
const Pricing = lazy(() => import("./pages/Pricing"));
const Privacy = lazy(() =>
  import("./pages/Legal").then((m) => ({ default: m.Privacy })),
);
const Terms = lazy(() =>
  import("./pages/Legal").then((m) => ({ default: m.Terms })),
);
// The post bodies load with the post page, not with every page of the site.
const InsightRoute = lazy(async () => {
  const [{ getInsight }, { default: InsightPost }] = await Promise.all([
    import("./data/insights"),
    import("./pages/InsightPost"),
  ]);
  return {
    default: function InsightRoute({ slug }: { slug: string }) {
      const post = getInsight(slug);
      return post ? <InsightPost post={post} /> : <NotFound />;
    },
  };
});
import { getServicePage } from "./data/servicePages";
import { AR_CHROME } from "./data/servicePagesAr";
import { getServicePageAr } from "./data/servicePagesAr";
import { INSIGHT_SLUGS_AR } from "./data/insightSlugsAr";
import { CASE_STUDIES } from "./data/content";
import { pathToSlug } from "./lib/host";

/** The matching page in the other language, for the Nav toggle. */
function altLanguage(path: string): { href: string; label: string } {
  const slug = pathToSlug(path);
  if (slug === "ar") return { href: "/", label: "English" };
  if (slug.startsWith("ar/")) return { href: `/${slug.slice(3)}`, label: "English" };
  const hasArInsight = slug.startsWith("insights/") && (INSIGHT_SLUGS_AR as readonly string[]).includes(slug.slice("insights/".length));
  if (isArPage(slug) || slug.startsWith("case-studies/") || hasArInsight || (getServicePage(slug) && getServicePageAr(slug))) {
    return { href: `/ar/${slug}`, label: "عربي" };
  }
  return { href: "/ar", label: "عربي" };
}

function Route({ path }: { path: string }) {
  const slug = pathToSlug(path);
  if (slug === "") return <Home />;
  if (slug === "services") return <Services />;
  if (slug === "pricing") return <Pricing />;
  if (slug === "contact") return <ContactPage />;
  if (slug === "case-studies") return <CaseStudies />;
  if (slug.startsWith("case-studies/")) {
    const study = CASE_STUDIES.find((item) => item.slug === slug.slice("case-studies/".length));
    if (study) return <CaseStudyPage study={study} />;
  }
  if (slug === "about") return <About />;
  if (slug === "insights") return <Insights />;
  if (slug === "privacy") return <Privacy />;
  if (slug === "terms") return <Terms />;
  if (slug === "ar") return <HomeAr />;

  // Arabic service pages: /ar/<service-slug>
  if (slug.startsWith("ar/")) {
    const rest = slug.slice("ar/".length);
    if (rest.startsWith("case-studies/")) {
      // Every published study has an Arabic version (caseStudiesAr.ts fails the build otherwise).
      const study = CASE_STUDIES.find((item) => item.slug === rest.slice("case-studies/".length));
      if (study) return <CaseStudyPageAr slug={study.slug} />;
    }
    if (rest.startsWith("insights/")) {
      const postSlug = rest.slice("insights/".length);
      if ((INSIGHT_SLUGS_AR as readonly string[]).includes(postSlug)) return <InsightPostAr slug={postSlug} />;
    }
    if (isArPage(rest)) {
      const Page = AR_PAGES[rest];
      return <Page />;
    }
    const arPage = getServicePageAr(rest);
    if (arPage) return <ServicePageAr page={arPage} />;
  }

  // No service page slug starts with "insights/", so an unknown post is a 404 here.
  if (slug.startsWith("insights/")) return <InsightRoute slug={slug.slice("insights/".length)} />;

  const page = getServicePage(slug);
  if (page) return <ServicePage page={page} />;

  // Unknown path: render a real 404 (Vercel serves this as 404.html).
  return <NotFound />;
}

export default function App({ path = "/" }: { path?: string }) {
  const slug = pathToSlug(path);
  const isArabic = slug === "ar" || slug.startsWith("ar/");
  const lang = altLanguage(path);

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
      <div className="grain relative min-h-dvh" dir={isArabic ? "rtl" : "ltr"} lang={isArabic ? "ar" : "en"}>
        {/*
          The skip link is the first thing a keyboard or screen-reader user
          reaches. On a page that declares `lang="ar"` it was still announcing
          "Skip to content" in English.
        */}
        <a
          href="#top"
          data-lenis-ignore
          className="skip-link"
        >
          {isArabic ? AR_CHROME.skipToContent : "Skip to content"}
        </a>

        <PageTransition />

        {/* Every page is full width under the floating pill nav (2026
            redesign). The home page lays out its own sections edge to edge;
            every other page sits in a centred column (see ShellLayout). */}
        <ShellLayout path={path} lang={lang} locale={isArabic ? "ar" : "en"} bleed={slug === ""}>
          <main className="relative z-10">
            <Suspense fallback={null}>
              <Route path={path} />
            </Suspense>
          </main>
        </ShellLayout>

        <ConsentBanner locale={isArabic ? "ar" : "en"} />
        {/* Reserve the bottom bar's height (plus the iOS home indicator) so
            the end of the page is never trapped underneath it. */}
        <div
          className="h-[calc(5rem+env(safe-area-inset-bottom))] lg:hidden"
          aria-hidden
        />
        <MobileTabBar path={path} locale={isArabic ? "ar" : "en"} />
      </div>
      </MotionConfig>
    </LazyMotion>
  );
}

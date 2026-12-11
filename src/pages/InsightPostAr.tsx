import InsightPost, { type InsightUi } from "./InsightPost";
import { INSIGHTS_AR, formatDateAr, getInsightAr } from "../data/insightsAr";
import { getCaseStudyAr, serviceAr } from "../data/caseStudiesAr";
import NotFound from "./NotFound";

/** Arabic reading time: 1 and 2 have their own forms, 3 to 10 take the plural. */
function minReadAr(n: number): string {
  if (n === 1) return "قراءة في دقيقة";
  if (n === 2) return "قراءة في دقيقتين";
  return n <= 10 ? `قراءة في ${n} دقائق` : `قراءة في ${n} دقيقة`;
}

/** INSIGHT_UI (InsightPost.tsx) in Arabic. */
export const INSIGHT_UI_AR: InsightUi = {
  eyebrow: "مقالات",
  updated: "حُدّث في",
  minRead: minReadAr,
  allInsights: "كل المقالات",
  onThisPage: "في هذه الصفحة",
  workedExample: "مثال تطبيقي",
  caseStudyLabel: (client) => `دراسة حالة: ${client}`,
  starterTitle: "هل يكفي موقع من صفحة واحدة؟",
  starterCta: "تفاصيل باقة البداية بسعر ثابت",
  auditTitle: "هل يحتاج عملك إلى خطة مماثلة؟",
  auditCta: "حجز تدقيق مجاني",
  sources: "المصادر",
  related: "خدمات ذات صلة",
  keepReading: "تابع القراءة",
};

/** `/ar/insights/<slug>`: InsightPost with the Arabic post, strings and links. */
export default function InsightPostAr({ slug }: { slug: string }) {
  const post = getInsightAr(slug);
  if (!post) return <NotFound />;
  return (
    <InsightPost
      post={post}
      loc={{
        ui: INSIGHT_UI_AR,
        base: "/ar/insights",
        about: "/ar/about",
        contact: "/ar/contact",
        // The pricing page describes the Starter.
        starter: "/ar/pricing",
        pool: INSIGHTS_AR,
        date: formatDateAr,
        service: serviceAr,
        caseStudy: (s) => {
          const c = getCaseStudyAr(s);
          return c && { href: `/ar/case-studies/${c.slug}`, client: c.client, category: c.category, summary: c.summary };
        },
      }}
    />
  );
}

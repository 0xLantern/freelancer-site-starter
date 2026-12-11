import { INSIGHTS, INSIGHT_SLUGS_AR, type Block, type InsightPost } from "./insights";
import { SITE } from "../site.config";

// Arabic versions of the posts in INSIGHT_SLUGS_AR. Only the words are here:
// dates, reading time, related services and case study come from the English
// post, so the two cannot drift apart. check() fails the build when a
// translation is missing or its blocks no longer line up with the English.

type ArText = {
  title: string;
  description: string;
  body: Block[];
  /** Labels and notes for the English post's sources, in the same order. */
  sources?: { label: string; note?: string }[];
};

const TEXT: Record<(typeof INSIGHT_SLUGS_AR)[number], ArText> = {
  "how-to-brief-a-freelancer": {
    title: "كتابة موجز مشروع لمستقل (مثال)",
    description: "قائمة قصيرة لموجز مشروع يستطيع المستقل أن يقدّم عرض سعر على أساسه. هذا مقال تجريبي يُستبدل بمقال حقيقي.",
    body: [
      { type: "p", text: "الموجز الواضح يؤدي إلى عرض سعر واضح. ولا يلزم أن يكون طويلًا: صفحة واحدة تجيب عن الأسئلة أدناه تكفي لمعظم المشاريع الصغيرة." },
      { type: "h2", text: "ما يتضمنه الموجز" },
      {
        type: "ul",
        items: [
          "ما يقدّمه النشاط التجاري ولمن، في جملة واحدة.",
          "الهدف الرئيسي من المشروع، مثل زيادة الاستفسارات أو تقليل الخطوات اليدوية.",
          "ما هو موجود بالفعل: النطاق والموقع والحسابات والمحتوى.",
          "الموعد النهائي، ومن يقدّم الملاحظات ويعتمد العمل.",
        ],
      },
      { type: "h2", text: "ما يمكن تركه" },
      { type: "p", text: "لا حاجة إلى قائمة طويلة بالمزايا المرغوبة. يكفي تحديد أول نسخة مفيدة وتأجيل الباقي، فالمقارنة بين العروض أسهل حين يكون النطاق صغيرًا وواضحًا." },
      { type: "quote", text: "الموجز الجيد يجيب عن الأسئلة التي سيطرحها المستقل في أول مكالمة." },
    ],
  },
};

/** Fails loudly when a translation falls out of step with its English post. */
function check(en: InsightPost, ar: ArText): void {
  const where = `insightsAr ${en.slug}`;
  if (!ar.title || !ar.description) throw new Error(`${where}: title and description are required`);
  if (ar.body.length !== en.body.length) throw new Error(`${where}: ${ar.body.length} blocks, English has ${en.body.length}`);
  ar.body.forEach((b, i) => {
    const e = en.body[i];
    if (b.type !== e.type) throw new Error(`${where}: block ${i} is ${b.type}, English is ${e.type}`);
    if (b.type === "ul" && e.type === "ul" && b.items.length !== e.items.length) {
      throw new Error(`${where}: list ${i} has ${b.items.length} items, English has ${e.items.length}`);
    }
  });
  if ((ar.sources?.length ?? 0) !== (en.sources?.length ?? 0)) throw new Error(`${where}: sources do not match the English`);
}

const ARABIC_MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];

/** "21 نوفمبر 2026": same digits as the English date, so SSR and client match. */
export function formatDateAr(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${ARABIC_MONTHS[m - 1]} ${y}`;
}

/** Same post with its words in Arabic; internal source links point at the Arabic page. */
export const INSIGHTS_AR: InsightPost[] = INSIGHT_SLUGS_AR.map((slug) => {
  const en = INSIGHTS.find((p) => p.slug === slug);
  if (!en) throw new Error(`insightsAr: no English post ${slug}`);
  const ar = TEXT[slug];
  check(en, ar);
  return {
    ...en,
    title: ar.title,
    description: ar.description,
    author: SITE.name,
    body: ar.body,
    sources: en.sources?.map((s, i) => ({
      ...s,
      url: s.url.startsWith("/") ? `/ar${s.url}` : s.url,
      label: ar.sources![i].label,
      note: ar.sources![i].note,
    })),
  };
});

export function getInsightAr(slug: string): InsightPost | undefined {
  return INSIGHTS_AR.find((p) => p.slug === slug);
}

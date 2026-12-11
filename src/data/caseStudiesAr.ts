// Arabic case studies for /ar/case-studies/<slug>. The text lives in
// caseStudiesArText.ts (generated from a translation pass, pending a
// native-speaker review); this file merges it over the English study and
// fails the build if the two ever drift apart.
import { CASE_STUDIES, type CaseStudy } from "./content";
import { getServicePageAr } from "./servicePagesAr";
import { CASE_STUDIES_AR_TEXT } from "./caseStudiesArText";

type ArText = (typeof CASE_STUDIES_AR_TEXT)[string];

/** Fields that are copied from the English unchanged (names, links, numbers). */
const SHARED = new Set(["year"]);

function check(en: CaseStudy, ar: ArText) {
  const enRecord = en as unknown as Record<string, unknown>;
  const arRecord = ar as unknown as Record<string, unknown>;
  for (const key of Object.keys(arRecord)) {
    const a = arRecord[key];
    const e = enRecord[key];
    if (e === undefined) throw new Error(`caseStudiesAr: ${en.slug}.${key} has no English`);
    if (Array.isArray(e) && (!Array.isArray(a) || a.length !== e.length)) {
      throw new Error(`caseStudiesAr: ${en.slug}.${key} has ${Array.isArray(a) ? a.length : 0} items, English has ${e.length}`);
    }
  }
  for (const key of ["challenge", "summary", "takeaway", "approach", "category", "location"]) {
    if (!(key in arRecord)) throw new Error(`caseStudiesAr: ${en.slug} has no Arabic ${key}`);
  }
  en.stats?.forEach((stat, i) => {
    if (ar.stats?.[i]?.value !== stat.value) throw new Error(`caseStudiesAr: ${en.slug} stat ${i} value differs`);
  });
}

/** The study in Arabic, or undefined when it has not been translated. */
export function getCaseStudyAr(slug: string): CaseStudy | undefined {
  const en = CASE_STUDIES.find((s) => s.slug === slug);
  if (!en || !Object.hasOwn(CASE_STUDIES_AR_TEXT, slug)) return undefined;
  const ar = CASE_STUDIES_AR_TEXT[slug]!;
  check(en, ar);
  const merged = { ...en } as Record<string, unknown>;
  for (const [key, value] of Object.entries(ar)) if (!SHARED.has(key)) merged[key] = value;
  // `results.heading` stays the English key; the page maps it to Arabic.
  if (en.results && ar.results) merged.results = { heading: en.results.heading, text: ar.results.text };
  return merged as unknown as CaseStudy;
}

export const CASE_STUDIES_AR: CaseStudy[] = CASE_STUDIES.flatMap((s) => getCaseStudyAr(s.slug) ?? []);

/** A related service's Arabic label and link, when it has an Arabic page. */
export function serviceAr(slug: string): { label: string; href: string } | undefined {
  const page = getServicePageAr(slug);
  return page ? { label: page.navLabel, href: `/ar/${slug}` } : undefined;
}

/** CASE_STUDY_UI (CaseStudyPage.tsx) in Arabic. */
export const CASE_STUDY_UI_AR = {
  bookAudit: "احجز تدقيقًا مجانيًا",
  updated: "حُدّث في",
  askWhatsApp: "اسألني على واتساب",
  allProjects: "كل المشاريع",
  cameTogether: "كيف اكتمل الأمر",
  fit: "لماذا كنت مناسبًا",
  skills: "المهارات",
  tookFrom: "ما تعلّمته",
  pickTime: "اختر موعدًا للحديث",
  visitSite: "زيارة الموقع",
  journey: "الرحلة خطوة بخطوة",
  challenge: "التحدي",
  needed: "ما الذي احتاج إلى التغيير",
  did: "ما الذي فعلته",
  changed: "ما الذي تغيّر",
  howIWorked: "كيف عملت",
  tools: "الأدوات",
  projectAlt: (client: string) => `مشروع ${client}`,
  measured: "نتائج مقيسة",
  delivered: "ما سلّمته",
  work: "العمل",
  placeholder: "صورة لاحقًا",
  outcome: "النتيجة",
  results: { "Results so far": "النتائج حتى الآن", "Starting point": "نقطة البداية" } as Record<string, string>,
  stack: "التقنيات",
  next: "ما سأفعله بعد ذلك",
  explore: "اطّلع على الخدمة",
  more: "دراسات حالة أخرى",
  prev: "دراسة الحالة السابقة",
  nextStudy: "دراسة الحالة التالية",
  visual: {
    screen: "الموقع المنشور",
    screenAlt: (client: string) => `${client}: لقطة من الموقع المنشور`,
    journey: "رحلة استفسار موثّقة",
    stats: "نتائج حملات منشورة",
    system: "النظام المسلَّم · نظرة عامة",
  },
};

export const caseStudyWhatsappAr = (client: string) =>
  `مرحبًا، قرأت دراسة حالة ${client} وأودّ مناقشة مشروع لعملي.`;

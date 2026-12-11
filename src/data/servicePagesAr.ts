// Arabic (MSA) content for the service pages, rendered at /ar/<slug> with
// dir="rtl". Sample copy: have a native speaker review it before publishing.
// UI labels use verbal nouns (حجز، فتح) rather than imperatives, so they
// address no one by gender.
import { STARTER, priceForSlug } from "./pricing";
import { aedAr } from "./homeAr";
import { SITE } from "../site.config";

/** "2,500 درهم" or "1,500 درهم شهريًا", read from the rate card so copy and offer agree. */
const fromAr = (slug: string): string => {
  const point = priceForSlug(slug);
  if (!point) throw new Error(`Arabic service page: no published price for ${slug}`);
  return `${aedAr(point.from)}${point.unit === "month" ? " شهريًا" : ""}`;
};

/** The price FAQ's closing line, said the same way on every page. */
const FIXED_AFTER_CALL = "والسعر النهائي ثابت ومكتوب بعد مكالمة مجانية.";

export interface ServicePageAr {
  slug: string;
  /** Last change to this page's copy (YYYY-MM-DD): its sitemap lastmod. Bump it with the copy. */
  updated: string;
  navLabel: string;
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  h1: string;
  lede: string;
  /**
   * The direct answer to the buyer's main question, shown before the detail
   * like the English page's glance. Only facts the English page or the rate
   * card already state: no invented prices, timings or claims.
   */
  answer: { q: string; a: string };
  bulletsHeading: string;
  bullets: { title: string; body: string }[];
  forWhoHeading: string;
  forWho: string[];
  faqsHeading: string;
  faqs: { q: string; a: string }[];
}

export const SERVICE_PAGES_AR: ServicePageAr[] = [
  {
    slug: "website-design",
    updated: "2026-12-11",
    navLabel: "المواقع",
    metaTitle: `${SITE.name} | تصميم المواقع`,
    metaDescription:
      "مواقع سريعة تعمل أولًا على الجوال للشركات الصغيرة، بسعر ثابت معلن مسبقًا، والموقع ملك صاحبه بالكامل.",
    eyebrow: "المواقع",
    h1: "موقع يجلب الاستفسارات، لا موقع للعرض فقط.",
    lede: "أصمّم وأبني مواقع سريعة وبسيطة للشركات الصغيرة. لكل صفحة مهمة واحدة: أن تساعد الزائر المناسب على التواصل.",
    answer: {
      q: "ماذا يشمل مشروع الموقع؟",
      a: `التصميم والبناء والنصوص للصفحات المطلوبة، مع نموذج تواصل وزر واتساب. موقع الصفحة الواحدة بسعر ثابت ${aedAr(STARTER.price)}، والمواقع الأكبر تبدأ من ${fromAr("website-design")}.`,
    },
    bulletsHeading: "ما الذي يشمله العمل",
    bullets: [
      { title: "للجوال أولًا", body: "معظم الزوار يصلون من الهاتف، لذلك يبدأ التصميم منه." },
      { title: "صفحات خدمات واضحة", body: "صفحة لكل خدمة، فيها النطاق والسعر وطريقة التواصل." },
      { title: "جاهز لمحركات البحث", body: "عناوين واضحة وصفحات سريعة وبيانات منظّمة من اليوم الأول." },
      { title: "ملكية كاملة", body: "الموقع والشيفرة والحسابات باسم صاحب العمل." },
    ],
    forWhoHeading: "لمن هذه الخدمة",
    forWho: [
      "الأعمال التي لا تملك موقعًا بعد",
      "أصحاب المواقع التي لا تجلب أي استفسار",
      "من يطلق خدمة جديدة",
    ],
    faqsHeading: "أسئلة عن المواقع",
    faqs: [
      { q: "كم تكلفة الموقع؟", a: `موقع الصفحة الواحدة بسعر ثابت ${aedAr(STARTER.price)}، والمواقع الأكبر تبدأ من ${fromAr("website-design")}. ${FIXED_AFTER_CALL}` },
      { q: "هل يكون الموقع ملكًا لصاحب العمل؟", a: "نعم. الموقع والشيفرة والحسابات تُسجَّل باسم صاحب العمل." },
      { q: "هل يمكن إعادة بناء موقع قائم؟", a: "نعم. أحتفظ بما ينجح، وأعيد بناء ما لا ينجح، وأحوّل الروابط القديمة حتى لا تتعطل." },
    ],
  },
  {
    slug: "seo",
    updated: "2026-12-11",
    navLabel: "تحسين محركات البحث (SEO)",
    metaTitle: `${SITE.name} | تحسين محركات البحث`,
    metaDescription:
      "تحسين تقني ومحلي لمحركات البحث للشركات الصغيرة: تدقيق، وإصلاحات حسب الأولوية، وتقرير شهري واضح.",
    eyebrow: "SEO",
    h1: "حتى يصل إليك من يبحث عن خدماتك.",
    lede: "أصلح ما يمنع محركات البحث من فهم الموقع، ثم أحسّن الصفحات التي يُفترض أن تجلب العمل.",
    answer: {
      q: "ماذا يشمل تحسين محركات البحث الشهري؟",
      a: `تدقيق، ثم الإصلاحات الأهم، ثم تحسين مستمر للصفحات، مع تقرير شهري. يبدأ من ${fromAr("seo")}. ولا أحد يستطيع ضمان المركز الأول في Google.`,
    },
    bulletsHeading: "ما الذي يشمله العمل",
    bullets: [
      { title: "إصلاحات تقنية", body: "الزحف والسرعة ومشكلات الجوال والروابط المعطّلة." },
      { title: "البحث المحلي", body: "ملف النشاط التجاري والقوائم، دقيقة ومتّسقة." },
      { title: "صفحات أوضح", body: "عناوين وإجابات واضحة في الصفحات المهمة." },
      { title: "تقارير واضحة", body: "تقرير شهري قصير: ما الذي تغيّر وما الخطوة التالية." },
    ],
    forWhoHeading: "لمن هذه الخدمة",
    forWho: [
      "الأعمال التي لا يجد أحد موقعها",
      "الخدمات المحلية التي تعتمد على البحث في الخرائط",
      "المواقع التي تراجعت في البحث بعد إعادة التصميم",
    ],
    faqsHeading: "أسئلة عن تحسين محركات البحث",
    faqs: [
      { q: "متى تظهر النتائج؟", a: "قد تظهر آثار الإصلاحات التقنية خلال أسابيع، أما التقدم الثابت فيحتاج عادةً بضعة أشهر." },
      { q: "هل يمكن ضمان المركز الأول في Google؟", a: "لا، ولا أحد يستطيع ذلك. ما أقدّمه هو إصلاح ما يعيق الموقع وتقرير صادق عن النتائج." },
      { q: "كم التكلفة؟", a: `يبدأ من ${fromAr("seo")}، حسب حجم الموقع. ${FIXED_AFTER_CALL}` },
    ],
  },
  {
    slug: "automation",
    updated: "2026-12-11",
    navLabel: "الأتمتة",
    metaTitle: `${SITE.name} | أتمتة الأعمال`,
    metaDescription:
      "أتمتة للشركات الصغيرة: نماذج وحجوزات ومتابعات تنتقل بين الأدوات دون نسخ ولصق.",
    eyebrow: "الأتمتة",
    h1: "نسخ ولصق أقل، وردود أسرع.",
    lede: "أربط النماذج والبريد والتقويم وجداول البيانات لتجري الخطوات المتكررة وحدها، ولا يتدخل أحد إلا عند الحاجة.",
    answer: {
      q: "ماذا يشمل مشروع الأتمتة؟",
      a: `خريطة للخطوات الحالية، ثم أتمتة مبنية على الأدوات الموجودة، مع تحويل الحالات غير الواضحة إلى شخص. يبدأ المشروع من ${fromAr("automation")}.`,
    },
    bulletsHeading: "ما الذي يمكن أتمتته",
    bullets: [
      { title: "متابعة الاستفسارات", body: "ردّ سريع على كل استفسار، وكلها في قائمة واحدة." },
      { title: "الحجوزات والتذكيرات", body: "تصل الحجوزات إلى التقويم وتُرسَل التذكيرات تلقائيًا." },
      { title: "البيانات بين الأدوات", body: "النماذج والجداول والفواتير ونظام العملاء متّسقة دون إعادة إدخال." },
      { title: "حدود واضحة", body: "أتمتة حيث توفّر الوقت، وشخص حيث يلزم التقدير." },
    ],
    forWhoHeading: "لمن هذه الخدمة",
    forWho: [
      "أصحاب الأعمال المثقلون بالمهام الإدارية المتكررة",
      "الفرق التي تخسر عملاء بسبب بطء الرد",
      "الأعمال التي تُدخل البيانات نفسها مرتين",
    ],
    faqsHeading: "أسئلة عن الأتمتة",
    faqs: [
      { q: "هل تستحق الأتمتة العناء لشركة صغيرة؟", a: "عادةً نعم، حين تتكرر الخطوة كل يوم. وإن لم تكن كذلك، أقول ذلك بوضوح." },
      { q: "هل تحلّ محلّ الفريق؟", a: "لا. تتولى الخطوات الروتينية ليتفرغ الفريق للعمل الذي يحتاج إلى البشر." },
      { q: "كم التكلفة؟", a: `يبدأ المشروع من ${fromAr("automation")}. ${FIXED_AFTER_CALL}` },
    ],
  },
];

export function getServicePageAr(slug: string): ServicePageAr | undefined {
  return SERVICE_PAGES_AR.find((p) => p.slug === slug);
}

// Shared Arabic UI strings for the Arabic service-page template.
export const AR_UI = {
  bookAudit: "حجز تدقيق مجاني",
  bookInstantly: "حجز موعد مباشرة",
  backHome: "العودة إلى الصفحة الرئيسية",
  english: "English",
  whatsapp: "التواصل عبر واتساب",
  draftNotice: "هذه نسخة عربية مبدئية قيد المراجعة.",
};

// Arabic site chrome (Nav / Footer / WhatsApp) for /ar pages.
export const AR_NAV_LINKS = [
  { label: "الخدمات", href: "/ar#services" },
  { label: "تواصل", href: "/ar#contact" },
];

export const AR_CHROME = {
  skipToContent: "تخطي إلى المحتوى",
  homeAria: `${SITE.name}، الصفحة الرئيسية`,
  bookAudit: "حجز تدقيق مجاني",
  openMenu: "فتح القائمة",
  closeMenu: "إغلاق القائمة",
  whatsappAria: `التواصل مع ${SITE.name} عبر واتساب`,
  footerTagline: "مواقع وتحسين بحث وأتمتة للأعمال الصغيرة.",
  footerServicesHeading: "الخدمات",
  footerContactHeading: "تواصل",
  footerRights: `${SITE.name} · ${SITE.locationAr}`,
  footerSince: "",
  linkedinAria: `${SITE.name} على LinkedIn`,
  instagramAria: `${SITE.name} على Instagram`,
  consentBody: "أستخدم تحليلات مجهولة لتحسين الموقع. لا تُشارَك أي بيانات ولا تُباع. التفاصيل في",
  consentPolicy: "سياسة الخصوصية",
  consentAccept: "أوافق",
  consentDecline: "أرفض",
  consentAria: "الموافقة على ملفات تعريف الارتباط",
};

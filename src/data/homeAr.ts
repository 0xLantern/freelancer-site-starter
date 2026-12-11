// Arabic copy for the /ar home page, which mirrors the English home (Home.tsx)
// section by section. Figures come from pricing.ts so the two languages cannot
// drift apart. Pending a native-speaker review, like servicePagesAr.ts.
import { CASE_STUDIES } from "./content";
import { NONPROFIT, STARTER, aed, priceForSlug } from "./pricing";
import { SITE } from "../site.config";

/**
 * "4,000 درهم": Western digits. Built on aed(), not toLocaleString, for the
 * hydration reason given there. Change the word if you bill in another currency.
 */
export const aedAr = (amount: number): string => `${aed(amount).replace(/^AED /, "")} درهم`;

/** "من 1,500 درهم شهريًا": a service's starting price, with its unit. */
const fromAr = (slug: string): string => {
  const price = priceForSlug(slug);
  if (!price) throw new Error(`Arabic home: no published price for ${slug}`);
  return `من ${aedAr(price.from)}${price.unit === "month" ? " شهريًا" : ""}`;
};

export const HERO_AR = {
  title: "يجدك العملاء.",
  accent: "وتصلك الاستفسارات.",
  lede: `مواقع وظهور في البحث وأتمتة بسيطة للشركات الصغيرة. أنا ${SITE.name}، وأعمل من ${SITE.locationAr}.`,
  cta: "حجز تدقيق مجاني",
  ctaNote: "مكالمة مجانية تنتهي بثلاث أولويات واضحة للإصلاح.",
  socialsAria: "حساباتي",
  toolsAria: "منصات أعمل عليها",
  resultsTitle: "نتائج باختصار",
  readMore: "عرض المزيد",
  caseStudy: "دراسة الحالة",
};

/**
 * One line per case study for the results strip, keyed by slug. Brand names
 * stay in Latin script; descriptive names are translated. Every case study in
 * content.ts needs a line here, or the build stops.
 */
const RESULTS_AR: Record<string, { client: string; category: string; takeaway: string }> = {
  "sample-website-redesign": {
    client: "Example Bakery",
    category: "المواقع",
    takeaway: "مثال: موقع مخبز صغير أُعيد تصميمه ليعمل على الجوال ويستقبل الطلبات عبر واتساب.",
  },
  "sample-booking-automation": {
    client: "Sample Clinic",
    category: "الأتمتة",
    takeaway: "مثال: حجوزات عيادة تصل إلى تقويم واحد، مع تذكير تلقائي قبل كل موعد.",
  },
};

/** The results strip, in the English order. Throws at build if a study has no Arabic line. */
export const RESULTS_STRIP_AR = CASE_STUDIES.map(({ slug }) => {
  const ar = RESULTS_AR[slug];
  if (!ar) throw new Error(`Arabic home: no results-strip line for case study ${slug}`);
  return { slug, ...ar };
});

export const SERVICES_AR = {
  particleWord: "يجدك العملاء.",
  title: "ما الذي يعيق عملك؟",
  aside: "أسعار البدء منشورة، والعرض الثابت يأتي بعد التدقيق المجاني.",
  pricingLink: "الأسعار وأسعار الجمعيات الخيرية",
  stages: ["موقع يعمل", "ظهور في البحث", "وقت أكثر"],
  faqTitle: "إجابات مباشرة.",
  faqIntro: "الأسئلة التي يطرحها الناس أولًا.",
  faqAll: "كل الأسئلة",
};

/**
 * The three service paths, in the same order as SERVICE_PATHS (English).
 * `proof` is the case-study slug shown beside each path.
 */
export const SERVICE_PATHS_AR = [
  {
    id: "websites",
    question: "موقعي لا يجلب استفسارات.",
    title: "المواقع",
    body: "موقع واضح يعرض ما يقدّمه عملك، ويعمل على الجوال، ويسهّل التواصل.",
    price: `المواقع ${fromAr("website-design")}`,
    priceHref: "/ar/pricing",
    links: [{ label: "تصميم المواقع", href: "/ar/website-design" }],
    proof: "sample-website-redesign",
  },
  {
    id: "search",
    question: "لا يجدنا الناس على Google.",
    title: "تحسين محركات البحث",
    body: "إصلاح ما يمنع محركات البحث من قراءة الموقع، ثم صفحات مبنية على ما يبحث عنه الناس.",
    price: `تحسين محركات البحث ${fromAr("seo")}`,
    priceHref: "/ar/pricing",
    links: [{ label: "تحسين محركات البحث", href: "/ar/seo" }],
    proof: "sample-website-redesign",
  },
  {
    id: "automation",
    question: "نخسر ساعات كل أسبوع في الأعمال المكتبية نفسها.",
    title: "الأتمتة",
    body: "ربط النماذج والحجوزات والرسائل، ليصل الرد إلى كل استفسار ويُتابَع دون نسخ ولصق.",
    price: `الأتمتة ${fromAr("automation")}`,
    priceHref: "/ar/pricing",
    links: [{ label: "الأتمتة", href: "/ar/automation" }],
    proof: "sample-booking-automation",
  },
];

/** The project card beside each service path (the Arabic of ProjectPreview). */
export const PROOF_AR: Record<string, { location: string; steps: string[]; caption: string; role: string }> = {
  "sample-website-redesign": {
    location: `${SITE.locationAr} · مخبز`,
    caption: "رحلة استفسار (مثال)",
    steps: ["صفحة الطلبات", "رسالة على واتساب", "طلب مؤكَّد"],
    role: "تصميم الموقع وبناؤه",
  },
  "sample-booking-automation": {
    location: `${SITE.locationAr} · عيادة`,
    caption: "نظام مُسلَّم (مثال)",
    steps: ["حجز عبر الموقع", "تقويم واحد", "تذكير قبل الموعد"],
    role: "ربط الحجوزات والتذكيرات",
  },
};

export const PROOF_UI_AR = { myWork: "عملي", read: "دراسة الحالة كاملة" };

/** FAQS (content.ts) in Arabic, same order. The home shows the first five, /ar/contact all. */
export const FAQS_AR = [
  {
    q: "كم التكلفة؟",
    a: `أسعار البدء منشورة: تحسين محركات البحث ${fromAr("seo")}، والمواقع ${fromAr("website-design")}، والأتمتة ${fromAr("automation")}. باقة البداية بسعر ثابت ${aedAr(STARTER.price)} لموقع من صفحة واحدة، والجمعيات غير الربحية والخيرية المسجّلة تدفع ${NONPROFIT.rate * 100}٪ فقط. السعر الدقيق يأتي في عرض مكتوب بعد مكالمة مجانية.`,
  },
  {
    q: "هل التدقيق مجاني فعلًا؟",
    a: "نعم. 60 دقيقة بلا أي التزام، وفي نهايتها خطة مكتوبة قصيرة، سواء استمر العمل معًا أم لا.",
  },
  {
    q: "هل توجد عقود طويلة؟",
    a: "لا. العمل المستمر شهري، ويمكن إيقافه في أي وقت.",
  },
  {
    q: "هل العمل مع الشركات الصغيرة ممكن؟",
    a: "نعم. معظم العملاء فرق صغيرة، وباقة البداية موجودة للميزانيات المحدودة.",
  },
  {
    q: "هل يمكن بناء موقع بلغتين؟",
    a: "نعم. يمكن أن يعمل الموقع بالعربية والإنجليزية، وتُكتب كل صفحة لقرّائها.",
  },
  {
    q: "متى يمكن البدء؟",
    a: "عادةً خلال أسبوعين من التدقيق المجاني.",
  },
];

export const PROCESS_AR = {
  title: "خطة قبل البناء",
  lead: "فهم المشكلة، ثم الاتفاق على النطاق، ثم البناء والاختبار والتسليم.",
  steps: [
    { no: "01", title: "الاستماع", body: "مكالمة قصيرة لفهم ما يعمل وما لا يعمل." },
    { no: "02", title: "التخطيط", body: "نطاق مكتوب، وجدول زمني، وسعر ثابت." },
    { no: "03", title: "البناء", body: "تحديثات منتظمة ونسخة تجريبية للمراجعة." },
    { no: "04", title: "الاختبار", body: "اختبار على الجوال والحاسوب قبل الإطلاق." },
    { no: "05", title: "الإطلاق والتسليم", body: "تسليم الشيفرة والحسابات والوثائق." },
  ],
};

export const WORK_AR = {
  title: "أمثلة على العمل.",
  lead: "دراسات حالة تجريبية، تُستبدل بأعمال حقيقية قبل النشر.",
  all: "كل دراسات الحالة",
};

export const CLOSE_AR = {
  marquee: "يجدك العملاء · تصلك الاستفسارات · متابعة · حجز مكالمة · ",
  titleLead: "لنجد ما الذي",
  titleAccent: "يبطئك",
  lead: "تدقيق مجاني، وخطة مفيدة تبقى معك سواء عملنا معًا أم لا.",
  deliverables: [
    "خريطة واضحة للأنظمة الحالية",
    "3 مكاسب سريعة قابلة للتطبيق فورًا",
    "خطة للخطوات التالية تبقى معك",
  ],
  cta: "حجز تدقيق مجاني",
  flowLabels: "استفسار|الموقع|نظام العملاء|واتساب|تم الحجز",
  rights: `${SITE.name} · ${SITE.locationAr}`,
  clocksAria: "التوقيت المحلي",
  /** Clock names in SiteClose, keyed by their English name. */
  cities: { [SITE.location]: SITE.locationAr, London: "لندن", "New York": "نيويورك" } as Record<string, string>,
  privacy: "الخصوصية (بالإنجليزية)",
  terms: "الشروط (بالإنجليزية)",
};

// Arabic copy for /ar/contact, /ar/pricing, /ar/about, /ar/services and
// /ar/case-studies. Each mirrors its English page. Figures are derived from
// pricing.ts so the two languages cannot quote different prices. Pending a
// native-speaker review, like servicePagesAr.ts and homeAr.ts.
import { CURRENCY, NONPROFIT, RATE_CARD, STARTER, priceForSlug, type PricePoint } from "./pricing";
import { getServicePageAr } from "./servicePagesAr";
import { aedAr } from "./homeAr";
import { SITE } from "../site.config";

/** The English pages that have an Arabic twin at /ar/<slug>. */
export const AR_PAGE_SLUGS = ["contact", "pricing", "about", "services", "case-studies", "insights"] as const;
export type ArPageSlug = (typeof AR_PAGE_SLUGS)[number];
export const isArPage = (slug: string): slug is ArPageSlug =>
  (AR_PAGE_SLUGS as readonly string[]).includes(slug);

/** Title, description and breadcrumb name per page, for lib/seo.ts. */
export const AR_PAGE_META: Record<ArPageSlug, { title: string; description: string; crumb: string }> = {
  contact: {
    title: `تواصل وتدقيق مجاني | ${SITE.name}`,
    description: `تواصل مع ${SITE.name}: طلب تدقيق مجاني، أو رسالة على واتساب، أو الأسئلة الشائعة.`,
    crumb: "تواصل",
  },
  pricing: {
    title: `الأسعار | ${SITE.name}`,
    description:
      "أسعار بدء منشورة للمواقع وتحسين محركات البحث والأتمتة، ونصف السعر للجمعيات الخيرية. عرض ثابت بعد تدقيق مجاني.",
    crumb: "الأسعار",
  },
  about: {
    title: `نبذة عن ${SITE.name}`,
    description: `${SITE.taglineAr}، في ${SITE.locationAr}.`,
    crumb: "نبذة عني",
  },
  services: {
    title: `الخدمات | ${SITE.name}`,
    description: "المواقع وتحسين محركات البحث والأتمتة للشركات الصغيرة، مع أسعار البدء.",
    crumb: "الخدمات",
  },
  "case-studies": {
    title: `دراسات حالة | ${SITE.name}`,
    description: "دراسات حالة تجريبية: إعادة تصميم موقع، وأتمتة حجوزات.",
    crumb: "دراسات الحالة",
  },
  insights: {
    title: `مقالات | ${SITE.name}`,
    description: "إجابات واضحة عن أسئلة أصحاب الأعمال الصغيرة: المواقع، والبحث، والعمل مع مستقل.",
    crumb: "مقالات",
  },
};

/** `/ar/insights`. Only some posts are translated; the rest link to the English hub. */
export const INSIGHTS_PAGE_AR = {
  crumb: "مقالات",
  title: "إجابات واضحة عن أسئلة حقيقية.",
  lede: "أفكار عملية عن المواقع والبحث والأتمتة للشركات الصغيرة.",
  railAria: "أنواع المحتوى",
  rail: "مقالات",
  intro: "مجانية للقراءة، دون تسجيل. هذه المقالات مترجمة إلى العربية، وبقية المقالات متاحة",
  english: "بالإنجليزية.",
  minutes: (n: number) => (n === 1 ? "دقيقة" : n === 2 ? "دقيقتان" : n <= 10 ? `${n} دقائق` : `${n} دقيقة`),
  read: "قراءة",
};

const UNIT_AR: Record<PricePoint["unit"], string> = {
  project: "",
  month: " شهريًا",
  day: " يوميًا",
  video: " لكل فيديو",
};

/** "من 2,500 درهم شهريًا": the Arabic of priceLabel(). */
export const priceLabelAr = (point: PricePoint): string => `من ${aedAr(point.from)}${UNIT_AR[point.unit]}`;

/** A rate-card row's Arabic name: the navLabel of its Arabic service page. */
export const serviceNameAr = (point: PricePoint): string => {
  const page = point.pageSlug ? getServicePageAr(point.pageSlug) : undefined;
  if (!page) throw new Error(`Arabic pricing: no Arabic service page for "${point.service}"`);
  return page.navLabel;
};

/** "from AED 2,500", "Free" or "Rate card floors", as PACKAGES writes them, in Arabic. */
export const packagePriceAr = (en: string): string => {
  if (en === "Free") return "مجانًا";
  if (en === "Rate card floors") return "حسب قائمة الأسعار";
  const amount = Number(en.replace(/[^\d]/g, ""));
  if (!amount) throw new Error(`Arabic pricing: cannot read package price "${en}"`);
  return en.startsWith("from") ? `من ${aedAr(amount)}` : aedAr(amount);
};

const from = (slug: string): number => {
  const point = priceForSlug(slug);
  if (!point) throw new Error(`Arabic pricing: no published price for ${slug}`);
  return point.from;
};
const pct = `${NONPROFIT.rate * 100}٪`;
const charity = (amount: number) => aedAr(amount * NONPROFIT.rate);

export const CONTACT_AR = {
  header: {
    eyebrow: "الأسئلة والتواصل",
    title: "تدقيق مجاني للأنظمة",
    lede: "تدقيق مدته 60 دقيقة لرسم صورة الإعداد الحالي وتحديد ثلاثة تغييرات للبدء بها.",
  },
  eyebrow: "تدقيق مجاني لأنظمة العمل",
  titleLead: "رأي صريح",
  titleAccent: "في أنظمتك",
  lede: "60 دقيقة بلا أي ضغط، تنتهي بخريطة واضحة للأنظمة وثلاثة مكاسب سريعة قابلة للتطبيق فورًا.",
  caseTitle: "تفاصيل المشروع",
  caseLede: "يصلك الرد على واتساب لمناقشة النطاق والخطوة التالية.",
  nextHeading: "ماذا يحدث بعد ذلك",
  steps: [
    "أؤكد موعد التدقيق على واتساب خلال ساعات قليلة.",
    "نلتقي 60 دقيقة: مكالمة أو Zoom أو حضوريًا.",
    "خلال 5 أيام عمل تصلك خطة مكتوبة بلغة واضحة.",
  ],
  walkAway: "النتيجة",
  deliverables: [
    "خريطة واضحة للأنظمة الحالية",
    "3 مكاسب سريعة قابلة للتطبيق فورًا",
    "خطة للخطوات التالية تبقى معك",
  ],
  bookInstantly: "حجز موعد مباشرة",
  location: SITE.locationAr,
  successTitle: "وصل الطلب، شكرًا.",
  successAudit: "وصل الطلب، وسأؤكد موعد التدقيق خلال ساعات قليلة. وللمتابعة الآن:",
  successCase: "وصل استفسار المشروع. سأرد على واتساب لمناقشة الخطوة التالية.",
  continueWhatsApp: "المتابعة على واتساب",
  topicAudit: "موضوع التدقيق: ",
  topicCase: "استفسار مشروع: ",
  optional: "(اختياري)",
  name: "الاسم",
  namePh: "الاسم الكامل",
  business: "النشاط التجاري",
  businessPh: "مثال: مخبز في وسط المدينة",
  email: "البريد الإلكتروني",
  phone: "واتساب أو الهاتف",
  message: "ما الذي يحتاج إلى بناء أو تحسين؟",
  hint: "هدف العمل، والأدوات المطلوب ربطها، وأي موعد إطلاق مستهدف.",
  messagePhAudit: "نريد أن تصل استفسارات الموقع إلى نظام إدارة العملاء…",
  messagePhCase: "نريد استفساراتنا أو مبيعاتنا أو عملياتنا في نظام واحد…",
  // The API answers in English; an Arabic page shows its own line instead.
  error: "تعذّر إرسال الطلب. يمكن المحاولة مرة أخرى، أو استخدام رابط واتساب أو البريد الإلكتروني.",
  sending: "جارٍ الإرسال…",
  submitAudit: "إرسال طلب التدقيق",
  submitCase: "إرسال استفسار المشروع",
  replyNote: "سأرد على واتساب خلال ساعات قليلة. بلا رسائل مزعجة أبدًا.",
  privacyNote: "تُستخدم البيانات للرد والمتابعة فقط.",
  privacyLink: "سياسة الخصوصية (بالإنجليزية)",
  waAudit: `مرحبًا ${SITE.name}، أرسلت طلب تدقيق عبر موقعك.`,
  waCase: `مرحبًا ${SITE.name}، أرسلت استفسار مشروع عبر موقعك.`,
  waDiscuss: (service: string) => `مرحبًا ${SITE.name}، أودّ مناقشة ${service}.`,
  waService: "الخدمة: ",
  waCaseStudy: "دراسة الحالة: ",
};

export const FAQ_UI_AR = { aria: "أسئلة شائعة", eyebrow: "أسئلة شائعة", title: "إجابات صادقة." };

export const PRICING_AR = {
  header: {
    eyebrow: "الأسعار",
    title: "كم التكلفة؟",
    lede: "باقة البداية بسعر ثابت، وأسعار بدء للمشاريع المخصّصة. وبعد تدقيق مجاني يصلك عرض مكتوب حسب النطاق.",
  },
  scopeAria: "نطاق المشروع",
  starterTitle: `موقع من صفحة واحدة بـ ${aedAr(STARTER.price)}`,
  starterBody: "خيار بسعر ثابت للشركة الصغيرة التي تحتاج موقعًا يعمل على الجوال وتصل استفساراته إلى واتساب.",
  starterCta: "السؤال عن باقة البداية",
  customTitle: "المواقع المخصّصة والأتمتة",
  customLead: "أمثلة:",
  customWebsite: "إعادة تصميم موقع (مثال)",
  customMid: "و",
  customAutomation: "أتمتة حجوزات (مثال)",
  customTail: ". ويحدّد التدقيق نطاق العمل وعمليات الربط.",
  customCta: "حجز تدقيق مجاني للمشروع",
  tabsLabel: "الأسعار",
  rateCard: "قائمة الأسعار",
  rateCardNote: `${RATE_CARD.length} ${RATE_CARD.length >= 3 && RATE_CARD.length <= 10 ? "خدمات" : "خدمة"}`,
  rateTitle: "أسعار البدء حسب الخدمة",
  caption: (part: number) => `أسعار البدء (${CURRENCY})، الجزء ${part} من 2`,
  colService: "الخدمة",
  colFrom: "يبدأ من",
  colCharity: "للجمعيات",
  rateNote: "كل رقم هنا نقطة بداية يحرّكها النطاق. ولهذا وُجد التدقيق المجاني، ونتيجته عرض مكتوب بسعر ثابت.",
  packages: "الباقات",
  packagesNote: "طرق للبدء",
  packagesTitle: "طرق للبدء",
  questions: "أسئلة شائعة",
  questionsTitle: "أسئلة شائعة عن الأسعار",
  charity: "أسعار الجمعيات الخيرية",
  charityNote: "نصف السعر",
  charityTitle: "نصف السعر للجمعيات الخيرية",
  charityBody: `الجمعيات غير الربحية والخيرية المسجّلة تدفع ${pct} من كل رقم في هذه الصفحة. يُرسل إثبات التسجيل مع الاستفسار، ويأتي العرض بالسعر المخفّض.`,
  charityWho: [
    "الجمعيات غير الربحية المسجّلة",
    "الجمعيات الخيرية المسجّلة",
    "المؤسسات المجتمعية المسجّلة",
  ],
};

/** PACKAGES (content.ts) in Arabic, same order. Prices come from the English via packagePriceAr. */
export const PACKAGES_AR = [
  {
    name: "التدقيق",
    pitch: "البداية من هنا",
    note: "بلا أي التزام",
    body: "مراجعة مدتها 60 دقيقة للموقع والاستفسارات والأدوات، تنتهي بخطة مكتوبة قصيرة.",
    cta: "حجز تدقيق مجاني",
    href: "/ar/contact",
  },
  {
    name: "باقة البداية",
    pitch: "لميزانية محدودة",
    note: "سعر ثابت",
    body: "موقع من صفحة واحدة بنطاق ثابت وسعر ثابت. يعمل على الجوال أولًا، سريع، وملك صاحبه بالكامل.",
    cta: "السؤال عن الباقة",
    href: "/ar/contact",
  },
  {
    name: "مشروع البناء",
    pitch: "مشروع محدد",
    note: "حسب المشروع",
    body: "موقع أو أتمتة، بنطاق وسعر محددين مسبقًا. ولكلٍّ منهما سعر البداية في قائمة الأسعار.",
    cta: "مناقشة المشروع",
    href: "/ar/contact",
  },
  {
    name: "الشراكة",
    pitch: "دعم مستمر",
    note: "شهريًا",
    body: "تحسين لمحركات البحث وتحديثات وإصلاحات صغيرة كل شهر، من شخص واحد. اشتراك شهري.",
    cta: "التواصل",
    href: "/ar/contact",
  },
];

/** PRICING_FAQS (lib/seo.ts) in Arabic, same order, figures from the rate card. */
export const PRICING_FAQS_AR = (() => {
  const web = from("website-design");
  return [
    {
      q: "كم تكلفة الموقع الإلكتروني؟",
      a: `يبدأ الموقع من ${aedAr(web)}. وإن كانت الميزانية محدودة، فباقة البداية بسعر ثابت ${aedAr(STARTER.price)} لموقع من صفحة واحدة. كل رقم نقطة بداية، والسعر الدقيق يأتي في عرض مكتوب بعد مكالمة مجانية.`,
    },
    {
      q: "ما أرخص خيار للشركات الصغيرة؟",
      a: `باقة البداية، بسعر ثابت ${aedAr(STARTER.price)}: صفحة واحدة تعرض العمل وما يثبت جودته وطريقة للتواصل، وملك صاحبها بالكامل.`,
    },
    {
      q: "هل توجد خصومات للجمعيات غير الربحية؟",
      a: `نعم. الجمعيات غير الربحية والخيرية المسجّلة تدفع ${pct} فقط على كل شيء. الموقع ${charity(web)} بدل ${aedAr(web)}. يُرسل إثبات التسجيل مع الاستفسار.`,
    },
    {
      q: "كم تكلفة تحسين محركات البحث والأتمتة؟",
      a: `يبدأ تحسين محركات البحث من ${aedAr(from("seo"))} شهريًا، والأتمتة من ${aedAr(from("automation"))}. ويعتمد المبلغ على النطاق، وتحدّده مكالمة مجانية قبل أي عرض سعر.`,
    },
    {
      q: "هل هذه الأسعار ثابتة؟",
      a: "الأرقام المنشورة حدود دنيا لا عروض أسعار. بعد مكالمة مجانية يصلك عرض مكتوب بنطاق حقيقي وسعر ثابت، فالرقم المتفق عليه هو ما يُدفع.",
    },
  ];
})();

export const SERVICES_PAGE_AR = {
  header: {
    eyebrow: "الخدمات",
    title: "المواقع والبحث والأتمتة",
    lede: "أبني المواقع، وأساعد الناس على إيجادها في البحث، وأربط الاستفسارات بمتابعة واضحة.",
    cta: "حجز تدقيق مجاني",
  },
  metaLine: "كل سعر في هذا الموقع نقطة بداية حقيقية، منشور مسبقًا.",
  metaRateCard: "قائمة الأسعار كاملة",
  metaStarter: "باقة للميزانية المحدودة",
  metaCharity: "ونصف السعر للجمعيات الخيرية.",
  pathsEyebrow: "حسب المشكلة",
  pathsTitle: "ثلاث طرق للبدء.",
  seeWork: "مثال على العمل: ",
  catalogueEyebrow: "القائمة الكاملة",
  catalogueTitle: "الخدمات كلها",
  noPrice: "يُسعَّر بعد التدقيق المجاني",
};

export const CASE_STUDIES_PAGE_AR = {
  header: {
    eyebrow: "المشاريع",
    title: "دراسات حالة تجريبية.",
    lede: "أمثلة توضّح شكل دراسة الحالة، تُستبدل بأعمال حقيقية قبل النشر.",
    cta: "حجز تدقيق مجاني",
    home: "الرئيسية",
  },
  title: "المشكلة، والبناء، والنتيجة.",
  filterAria: "تصفية دراسات الحالة",
  /** Keyed by the ids in CASE_STUDY_FILTERS (content.ts), plus "all". */
  filters: {
    all: "الكل",
    web: "المواقع",
    seo: "تحسين محركات البحث",
    automation: "الأتمتة",
  } as Record<string, string>,
  showing: (shown: number, total: number) => `يظهر ${shown} من ${total} دراسة حالة`,
  nda: "بعض الأعمال محمية باتفاقيات سرية ولا تظهر هنا.",
};

export const ABOUT_AR = {
  crumb: "نبذة عني",
  home: "الرئيسية",
  title: `مرحبًا، أنا ${SITE.name}`,
  lede: `${SITE.taglineAr} في ${SITE.locationAr}. [نص تجريبي: جملتان عن العملاء وطريقة العمل.]`,
  portraitAria: `${SITE.name}، ${SITE.taglineAr}`,
  place: `${SITE.locationAr} · حضوريًا أو عن بُعد`,
  bookAudit: "حجز تدقيق مجاني",
  skillsTitle: "المهارات والأدوات",
  /** engineeringSkills.json titles in Arabic; the tool names stay in English. */
  skills: {
    Websites: "المواقع",
    Search: "البحث",
    Automation: "الأتمتة",
  } as Record<string, string>,
  rowsLead: "أمثلة:",
  rowsFlutter: "إعادة تصميم موقع (مثال)",
  rowsAnd: "و",
  rowsShop: "أتمتة حجوزات (مثال)",
  rowsTail: ".",
  availabilityTitle: "التوفّر",
  availability: "[نص تجريبي: أوقات التوفّر، والعمل حضوريًا أو عن بُعد.]",
  emailRole: "التواصل عبر البريد الإلكتروني",
  tabsLabel: `عن ${SITE.name}`,
  tabProjects: "المشاريع والنتائج",
  tabHow: "كيف أعمل",
  tabApproach: "منهجي",
  tabWhy: "لماذا أفعل ذلك",
  projects: [
    {
      slug: "sample-website-redesign",
      title: "Example Bakery (مثال)",
      work: "[نص تجريبي: ما بُني، وما تغيّر بعده.]",
    },
    {
      slug: "sample-booking-automation",
      title: "Sample Clinic (مثال)",
      work: "[نص تجريبي: ما رُبط، والوقت الذي وُفّر.]",
    },
  ],
  how: [
    "[نص تجريبي: بداية المشروع، ومن يعمل عليه.]",
    "[نص تجريبي: قياس النتائج والإبلاغ عنها.]",
  ],
  focus: [
    "البدء بطريقة إيجاد العملاء للعمل، واستفسارهم، وتلقّيهم الرد.",
    "الاتفاق على أصغر بناء يحل المشكلة.",
    "اختبار سير العمل كاملًا قبل الإطلاق.",
    "تسليم الشيفرة والحسابات والوثائق التي يحتاجها الفريق.",
  ],
  why: "[نص تجريبي: جملة واحدة عن سبب هذا العمل.]",
};

/** AboutIntro in Arabic. Disciplines in the English order, linking to the Arabic service pages. */
export const ABOUT_INTRO_AR = {
  aria: "مقدّمة",
  headline: "المواقع والظهور في البحث وتتبّع الاستفسارات في مشروع واحد",
  body: "استفسار الموقع لا قيمة له إن لم يتابعه أحد. أربط الصفحات التي يجدها الناس في البحث بالنماذج وواتساب ونظام إدارة العملاء الذي يستخدمه الفريق للرد.",
  disciplines: [
    { title: "المواقع", tools: "التصميم والبناء والنماذج وزر واتساب", href: "/ar/website-design" },
    { title: "تحسين محركات البحث", tools: "الإصلاحات التقنية وصفحات الخدمات وSearch Console وGA4", href: "/ar/seo" },
    { title: "الأتمتة", tools: "النماذج وأدوات الحجز ونظام إدارة العملاء وواتساب", href: "/ar/automation" },
  ],
};

// The Arabic case-study text; edit freely, caseStudiesAr.ts checks it against
// the English. Pending a native-speaker review.
// Shape: the English CaseStudy text fields per slug; `results.heading` and stat values stay English.
type Item = { title: string; detail: string };
export type CaseStudyArText = {
  client: string; title?: string; location: string; category: string; challenge: string; summary: string;
  metaDescription?: string; approach: string[]; stats?: { value: string; label: string }[]; statsNote?: string; scope?: string[];
  takeaway: string; outcomes?: Item[]; outcomesNote?: string; journey?: Item[]; howIWorked?: string;
  results?: { heading: string; text: string }; stack?: string[]; next?: string[]; year?: string; role?: string;
  story?: { neededLabel: string; timelineNote: string; fit: string[]; skills: string[]; reflection: string; cta: string };
};

export const CASE_STUDIES_AR_TEXT: Record<string, CaseStudyArText> = {
  "sample-website-redesign": {
    "client": "Example Bakery",
    "title": "إعادة تصميم موقع Example Bakery (مثال)",
    "location": "مدينتك · مخبز",
    "category": "إعادة تصميم موقع",
    "metaDescription": "دراسة حالة توضيحية: موقع مخبز صغير أُعيد بناؤه حول قائمة المنتجات ومواعيد العمل وطلبات الكعك. تُستبدل بمشروع حقيقي.",
    "challenge": "كان الموقع القديم بطيئًا على الجوال، وقائمة المنتجات في ملف PDF، ولم تكن هناك طريقة واضحة لطلب كعكة.",
    "summary": "موقع يعمل على الجوال أولًا، فيه قائمة المنتجات صفحة مستقلة، ومواعيد العمل واضحة، ونموذج طلب بسيط (مثال).",
    "approach": [
      "تحويل قائمة PDF إلى صفحة سريعة التحميل على الجوال",
      "وضع مواعيد العمل والعنوان والخريطة أعلى كل صفحة",
      "إضافة نموذج لطلب كعك المناسبات",
      "إعداد الملف التجاري لتتطابق المواعيد في كل مكان"
    ],
    "scope": [
      "تصميم الموقع وبناؤه",
      "صفحتا القائمة والطلبات",
      "بيانات التواصل والخريطة",
      "الملف التجاري"
    ],
    "takeaway": "موقع يسهل استخدامه على الجوال، وطلبات الكعك تصل عبر نموذج واحد.",
    "outcomes": [
      {
        "title": "مكان واحد للطلب",
        "detail": "تصل طلبات الكعك عبر النموذج بدل رسائل متفرقة."
      },
      {
        "title": "مواعيد متطابقة",
        "detail": "يعرض الموقع والملف التجاري مواعيد العمل نفسها."
      },
      {
        "title": "صفحات أسرع",
        "detail": "تُفتح القائمة صفحةً لا ملف PDF للتنزيل."
      }
    ],
    "outcomesNote": "نتائج توضيحية لنشاط تجاري خيالي. تُستبدل بما يؤكده العميل فعلًا."
  }
};

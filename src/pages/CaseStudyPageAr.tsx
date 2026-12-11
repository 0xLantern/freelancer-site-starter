import CaseStudyPage from "./CaseStudyPage";
import { CASE_STUDIES_AR, CASE_STUDY_UI_AR, caseStudyWhatsappAr, getCaseStudyAr, serviceAr } from "../data/caseStudiesAr";
import NotFound from "./NotFound";
import { formatDateAr } from "../data/insightsAr";

/** `/ar/case-studies/<slug>`: CaseStudyPage with the Arabic study, strings and links. */
export default function CaseStudyPageAr({ slug }: { slug: string }) {
  const study = getCaseStudyAr(slug);
  if (!study) return <NotFound />;
  return (
    <CaseStudyPage
      study={study}
      loc={{
        ui: CASE_STUDY_UI_AR,
        base: "/ar/case-studies",
        contact: "/ar/contact",
        whatsapp: caseStudyWhatsappAr,
        clientOf: (slug) => CASE_STUDIES_AR.find((s) => s.slug === slug)?.client ?? slug,
        service: serviceAr,
        about: "/ar/about",
        date: formatDateAr,
      }}
    />
  );
}

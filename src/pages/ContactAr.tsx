import PageHeader from "../components/page/PageHeader";
import FAQ from "../components/FAQ";
import Contact from "../components/Contact";
import { CONTACT_AR } from "../data/pagesAr";

/** `/ar/contact`: ContactPage in Arabic. Same form, same /api/enquiry. */
export default function ContactAr() {
  const h = CONTACT_AR.header;
  return (
    <>
      <PageHeader
        eyebrow={h.eyebrow}
        title={<>{h.title}</>}
        lede={h.lede}
        titleClass="text-3xl leading-[1.45] sm:text-4xl"
      />
      <div className="grid gap-3 board:grid-cols-[1.4fr_0.6fr]">
        <Contact compact locale="ar" />
        <FAQ compact locale="ar" />
      </div>
    </>
  );
}

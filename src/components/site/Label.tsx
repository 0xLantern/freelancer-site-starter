/**
 * Section label: a small gold diamond, the English word (which decodes on scroll) and the same
 * label in Arabic beside it. The Arabic is part of the design, so it is not hidden from screen
 * readers; it carries lang="ar" so it is read in Arabic.
 */
export default function Label({ en, ar }: { en: string; ar: string }) {
  return (
    <p className="home-label">
      <span data-scramble>{en}</span>
      <span lang="ar" dir="rtl">
        {ar}
      </span>
    </p>
  );
}

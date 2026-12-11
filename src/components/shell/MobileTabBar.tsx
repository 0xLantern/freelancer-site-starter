import { CalendarCheck } from "lucide-react";
import { MOBILE_BAR_NAV, isNavActive, navLabel, navTarget } from "../../data/shell";

/**
 * The phone's fixed bottom bar.
 *
 * The items in MOBILE_BAR_NAV (data/shell.ts), with Contact raised into the
 * middle as the primary action: the one thing a visitor on a phone is most
 * likely to want. The rest stay one tap away in the menu at the top.
 *
 * `env(safe-area-inset-bottom)` keeps the row clear of the iOS home indicator,
 * and App.tsx reserves the matching height at the end of the document so the
 * footer is never trapped underneath.
 */
export default function MobileTabBar({
  path,
  locale = "en",
}: {
  path: string;
  locale?: "en" | "ar";
}) {
  const items = MOBILE_BAR_NAV;
  const primaryHref = locale === "ar" ? "/ar/contact" : "/contact";
  const columns = items.length === 5 ? "grid-cols-5" : "grid-cols-4";

  return (
    <nav
      aria-label={locale === "ar" ? "التنقل الرئيسي" : "Primary, compact"}
      className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-panel/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
    >
      <ul className={`mx-auto grid max-w-lg ${columns} items-end px-2 pt-1.5`}>
        {items.map((item) => {
          const Icon = item.icon;
          const label = navLabel(item, locale, true);
          const href = navTarget(item, locale);
          const isPrimary = item.href === primaryHref;
          const active = isNavActive(item, path);

          if (isPrimary) {
            return (
              <li key={item.href} className="flex justify-center">
                <a
                  href={href}
                  aria-current={active ? "page" : undefined}
                  data-cta="mobile_audit"
                  className="group -mt-6 flex w-full flex-col items-center gap-1 rounded-2xl pb-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-panel"
                >
                  <span className="grid h-14 w-14 place-items-center rounded-full border-4 border-panel bg-navy text-fg-onSolid shadow-card-hover transition duration-300 ease-smooth group-active:scale-95">
                    <CalendarCheck size={21} strokeWidth={2.2} aria-hidden />
                  </span>
                  <span className="text-[0.68rem] font-bold text-fg">{locale === "ar" ? "تدقيق مجاني" : "Free audit"}</span>
                </a>
              </li>
            );
          }

          return (
            <li key={item.href}>
              <a
                href={href}
                aria-current={active ? "page" : undefined}
                className={`group flex min-h-[3.25rem] flex-col items-center justify-center gap-1 rounded-xl px-1 pb-1.5 pt-1 text-[0.68rem] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  active ? "text-accent-deep" : "text-fg-soft"
                }`}
              >
                <Icon size={21} className={active ? "text-accent" : "text-fg-faint"} />
                <span className="max-w-full truncate">{label}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

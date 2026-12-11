import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { animate } from "framer-motion";
import { EASE } from "../../lib/motion";
import { useReducedMotionPref } from "../../lib/usePrefs";

export interface TabView {
  /** Doubles as the URL fragment, so an old #anchor can keep working. */
  id: string;
  label: string;
  /** Small count or qualifier beside the label. */
  note?: string;
  content: ReactNode;
}

interface TabbedViewsProps {
  views: TabView[];
  /** Names the tablist for a screen reader. */
  label: string;
  className?: string;
  /**
   * Opt-in motion: the selected pill glides to the tapped tab and the new
   * view fades up. Off by default, so pages that should stay still are
   * untouched. Needs a LazyMotion parent.
   */
  animated?: boolean;
}

/**
 * One page, several views.
 *
 * Used where a page carries more than a screen of material that does not have
 * to be read at once — the pricing table beside its packages, the About page's
 * four notes. The first view is the default and leaves the URL clean; the rest
 * write their id as the fragment, so every view is linkable and a `#packages`
 * or `#nonprofit` link published before this existed still lands on the right
 * one.
 *
 * Every panel stays in the DOM and only its `hidden` attribute changes, so the
 * prerendered HTML carries all of them as plain text whether or not a visitor
 * ever switches. That is the whole reason this is a disclosure rather than
 * separate routes.
 *
 * A real tablist: `aria-selected` and `aria-controls` are wired, focus roves
 * with the arrow keys, and only the selected tab is in the tab order.
 */
export default function TabbedViews({ views, label, className = "", animated = false }: TabbedViewsProps) {
  const first = views[0].id;
  const [active, setActive] = useState(first);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const listRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotionPref();
  const activeIndex = views.findIndex((v) => v.id === active);
  const panels = useRef<(HTMLDivElement | null)[]>([]);

  // The view just picked turns in like a page: from the right when moving on,
  // from the left when going back, in step with the pill's 0.4s glide. Runs
  // before paint so the new view never flashes in place first. The view shown
  // on load is untouched. Reduced motion keeps only the fade (imperative
  // animate() ignores MotionConfig, as place() below also allows for).
  const prevPanel = useRef(activeIndex);
  useLayoutEffect(() => {
    const from = prevPanel.current;
    prevPanel.current = activeIndex;
    if (!animated || from === activeIndex) return;
    const el = panels.current[activeIndex];
    if (!el) return;
    const dir = activeIndex > from ? 1 : -1;
    el.style.opacity = "0";
    const turn = animate(el, reduced ? { opacity: [0, 1] } : { opacity: [0, 1], x: [dir * 14, 0] }, { duration: 0.4, ease: EASE });
    // Finish rather than freeze, so a view is never left part-way through its turn.
    return () => turn.complete();
  }, [animated, activeIndex, reduced]);

  // The gliding pill. Until it has been placed once, each tab keeps its own
  // navy background (prerendered HTML, no JS), then `data-pill` hands the
  // job to the pill. It glides only when the reader picks a tab, and jumps
  // straight into place on load and whenever the row resizes (fonts loading,
  // rotating a phone). The resize watcher lives in its own effect: a fresh
  // ResizeObserver reports once on observe(), which would cut every glide short.
  const activeRef = useRef(activeIndex);
  const place = useCallback(
    (glide: boolean) => {
      const tab = tabs.current[activeRef.current];
      const pill = pillRef.current;
      if (!tab || !pill) return;
      const to = { x: tab.offsetLeft, y: tab.offsetTop, width: tab.offsetWidth, height: tab.offsetHeight };
      animate(pill, to, glide && !reduced ? { duration: 0.4, ease: EASE } : { duration: 0 });
    },
    [reduced],
  );
  useEffect(() => {
    const list = listRef.current;
    if (!animated || !list) return;
    place(false);
    list.dataset.pill = "ready";
    const ro = new ResizeObserver(() => place(false));
    ro.observe(list);
    return () => ro.disconnect();
  }, [animated, place]);
  useEffect(() => {
    if (!animated || activeRef.current === activeIndex) return;
    activeRef.current = activeIndex;
    place(true);
  }, [animated, activeIndex, place]);

  // Keep the open tab in view when the row scrolls sideways. Scrolls the row
  // itself, never the page, so it is safe on load and on every switch.
  useEffect(() => {
    const list = listRef.current;
    const tab = tabs.current[views.findIndex((v) => v.id === active)];
    if (!list || !tab || list.scrollWidth <= list.clientWidth) return;
    const left = tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2;
    list.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
  }, [active, views]);

  // `views` is rebuilt on every render, so the ids are joined into a plain
  // string the callback can depend on without re-subscribing each time.
  const ids = views.map((v) => v.id).join(",");
  const sync = useCallback(() => {
    if (typeof window === "undefined") return;
    const hash = window.location.hash.slice(1);
    // A fragment that names a view opens it, and no fragment means the first.
    // Any other fragment is an in-page anchor elsewhere on the page (e.g.
    // /services#faq), and must not snap the reader back to the first view.
    if (!hash) setActive(first);
    else if (ids.split(",").includes(hash)) setActive(hash);
  }, [ids, first]);

  useEffect(() => {
    // The fragment is client state: reading it during render would break
    // hydration, and `hashchange` keeps a pasted link working.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- resolve the URL after matching the server snapshot
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [sync]);

  const show = (next: string) => {
    setActive(next);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.hash = next === first ? "" : next;
      window.history.replaceState(null, "", url);
    }
  };

  const onKey = (index: number) => (event: React.KeyboardEvent) => {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (step === 0) return;
    event.preventDefault();
    const next = (index + step + views.length) % views.length;
    show(views[next].id);
    tabs.current[next]?.focus();
  };

  return (
    <div className={className}>
      <div
        role="tablist"
        aria-label={label}
        ref={listRef}
        // One row that swipes sideways on a narrow screen, never a wrap: a
        // wrapped pill row split "Sermons & worship" over three lines and left
        // one tab stranded on a row of its own.
        className="group/tabs relative mb-3 flex max-w-full gap-1.5 overflow-x-auto overscroll-x-contain rounded-full border border-line bg-panel p-1 [scrollbar-width:none] sm:w-fit [&::-webkit-scrollbar]:hidden"
      >
        {animated && (
          <span
            ref={pillRef}
            aria-hidden
            className="pointer-events-none absolute left-0 top-0 rounded-full bg-navy opacity-0 shadow-solid group-data-[pill=ready]/tabs:opacity-100"
          />
        )}
        {views.map((view, i) => {
          const on = active === view.id;
          return (
            <button
              key={view.id}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              id={view.id}
              type="button"
              role="tab"
              aria-selected={on}
              aria-controls={`${view.id}-panel`}
              tabIndex={on ? 0 : -1}
              onClick={() => show(view.id)}
              onKeyDown={onKey(i)}
              className={`relative flex min-h-10 shrink-0 grow items-center justify-center gap-2 whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-bold transition board:min-h-8 board:py-1 sm:min-h-9 sm:grow-0 ${animated ? "duration-300 active:scale-[0.96] motion-reduce:active:scale-100 " : ""}${
                on
                  ? `bg-navy text-fg-onSolid shadow-solid${animated ? " group-data-[pill=ready]/tabs:bg-transparent group-data-[pill=ready]/tabs:shadow-none" : ""}`
                  : "text-fg-soft hover:bg-panel-alt hover:text-accent-deep"
              }`}
            >
              {view.label}
              {view.note && (
                <span
                  className={`font-technical text-xs font-semibold ${
                    on ? "text-fg-onSolid/75" : "text-fg-faint"
                  }`}
                >
                  {view.note}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {views.map((view, i) => (
        <div
          key={view.id}
          id={`${view.id}-panel`}
          role="tabpanel"
          aria-labelledby={view.id}
          hidden={active !== view.id}
          tabIndex={0}
        >
          {animated ? (
            <div
              ref={(el) => {
                panels.current[i] = el;
              }}
            >
              {view.content}
            </div>
          ) : (
            view.content
          )}
        </div>
      ))}
    </div>
  );
}

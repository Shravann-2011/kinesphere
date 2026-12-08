import { useEffect } from "react";

/* The last section of a page and the site footer read as one closing screen:
   the section is sized to (viewport - footer height) via --footer-h, and once
   scrolling settles heading down with the section on screen, the page glides
   to land on that view. Give the section
   style={{ minHeight: "calc(100svh - var(--footer-h, 0px))" }}. */
type LenisLike = {
  scroll: number;
  limit: number;
  direction: number;
  isStopped: boolean;
  on: (e: "scroll", cb: () => void) => () => void;
  scrollTo: (
    target: number,
    opts?: { duration?: number; easing?: (t: number) => number; lock?: boolean; onComplete?: () => void },
  ) => void;
};

export function useClosingSnap(ref: React.RefObject<HTMLElement | null>) {
  // Size: closing block = viewport minus the footer, kept in sync as it resizes.
  useEffect(() => {
    const el = ref.current;
    const footer = document.querySelector<HTMLElement>(".site-footer");
    if (!el || !footer) return;
    const sync = () => el.style.setProperty("--footer-h", `${footer.offsetHeight}px`);
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(footer);
    return () => ro.disconnect();
  }, [ref]);

  // Snap: once scrolling settles heading down with the block on screen,
  // glide to the bottom so the closing line and the footer land together.
  useEffect(() => {
    let off: (() => void) | undefined;
    let wait = 0;
    let settle = 0;
    let snapping = false;
    let dir = 1;

    const attach = (lenis: LenisLike) => {
      off = lenis.on("scroll", () => {
        if (snapping) return;
        if (lenis.direction) dir = lenis.direction;
        window.clearTimeout(settle);
        settle = window.setTimeout(() => {
          const el = ref.current;
          if (!el || lenis.isStopped || dir < 0) return;
          const top = el.getBoundingClientRect().top;
          const vh = window.innerHeight;
          // only when the block is showing but the view hasn't landed yet
          if (top <= 1 || top > vh * 0.92) return;
          const target = Math.min(lenis.scroll + top, lenis.limit);
          if (Math.abs(target - lenis.scroll) < 2) return;
          snapping = true;
          lenis.scrollTo(target, {
            duration: 0.9,
            easing: (t) => 1 - Math.pow(1 - t, 3),
            lock: true,
            onComplete: () => {
              snapping = false;
            },
          });
          window.setTimeout(() => (snapping = false), 1300);
        }, 140);
      });
    };

    const find = () => {
      const lenis = (window as unknown as { __lenis?: LenisLike }).__lenis;
      if (lenis) attach(lenis);
      else wait = window.setTimeout(find, 250);
    };
    find();
    return () => {
      window.clearTimeout(wait);
      window.clearTimeout(settle);
      off?.();
    };
  }, [ref]);
}


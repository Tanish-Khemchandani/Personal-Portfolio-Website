import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";

/**
 * Inertia scrolling for the whole page.
 *
 * Lenis rather than GSAP's ScrollSmoother on purpose: ScrollSmoother scrolls by
 * transforming a content wrapper, and a CSS transform creates a new containing
 * block — every `position: fixed` / `position: sticky` inside it stops behaving
 * (the sticky navbar and the footer's glass pane both depend on it). Lenis
 * drives the real window scroll instead, so sticky/fixed, scrollspy and anchors
 * keep working.
 *
 * Frames come from GSAP's ticker so the page runs one rAF loop, shared with the
 * hero timeline. Lenis honours `prefers-reduced-motion` on its own, falling back
 * to 1:1 scrolling.
 *
 * In-page anchors are intercepted here rather than with Lenis' `anchors` option:
 * that handler animates the scroll but doesn't prevent the browser's native hash
 * jump, so both run at once. Preventing it keeps the movement solely Lenis'.
 */
export default function useSmoothScroll(enabled) {
  useEffect(() => {
    if (!enabled) return;

    // A hard follow rather than a floaty glide: `lerp` tracks the wheel with a
    // constant, short catch-up instead of easing over a fixed duration, so every
    // notch lands almost immediately with just enough trail to feel smooth. It
    // also removes the long tail a duration-based curve leaves behind, which is
    // what made fast flicks feel like they kept coasting after you stopped.
    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.5,
    });

    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const onClick = (event) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const link = event.target instanceof Element ? event.target.closest('a[href^="#"]') : null;
      if (!link) return;

      const hash = link.getAttribute("href");
      if (!hash || hash.length < 2) return;

      const target = document.querySelector(hash);
      if (!target) return;

      event.preventDefault();

      // No custom offset: Lenis already subtracts the page's scroll-padding-top
      // (the navbar gap) from the target. Landing exactly there puts the section
      // top just inside the scrollspy's own offset, so the nav highlights the
      // section you jumped to instead of the one before it.
      // a shorter hop: the same firmness as the wheel, just a longer distance
      lenis.scrollTo(target, { duration: 1.1 });
      window.history.pushState(null, "", hash);
    };

    document.addEventListener("click", onClick);

    return () => {
      document.removeEventListener("click", onClick);
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
    };
  }, [enabled]);
}

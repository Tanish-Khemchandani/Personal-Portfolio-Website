import { useEffect } from "react";
import Lenis from "lenis";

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
 * Lenis runs its own requestAnimationFrame loop (`autoRaf`). It used to be
 * driven from GSAP's ticker, but section jumps then started and never advanced:
 * `scrollTo` set `isScrolling` and stopped. Letting Lenis own its loop fixes the
 * jumps and costs less than driving it from outside.
 *
 * In-page anchors are intercepted here rather than with Lenis' `anchors` option:
 * that handler animates the scroll but doesn't prevent the browser's native hash
 * jump, so both run at once. Preventing it keeps the movement solely Lenis'.
 */
export default function useSmoothScroll(enabled) {
  useEffect(() => {
    if (!enabled) return;

    // `lerp` is the share of the remaining distance the page covers each frame,
    // so a lower number is a longer glide. 0.065 gives roughly a second of
    // travel per notch — long enough that the movement is felt as smoothness
    // rather than snapping, short enough that it never feels like it is
    // catching up with the wheel.
    const lenis = new Lenis({
      lerp: 0.065,
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.5,
      autoRaf: true,
    });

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

      // Land on the section's middle, not its top. A desktop section is taller
      // than the screen, so aligning its top with the viewport edge left the
      // centred content sitting below the fold — About, Skills, Certifications
      // and Education looked half-empty after a nav click. The offset below is
      // half the section minus half the screen; a section that fills the screen
      // gets an offset of zero and lands exactly as before.
      const rect = target.getBoundingClientRect();
      // Lenis subtracts the page's scroll-padding-top (the navbar gap) from every
      // element target, so it has to be added back or the landing sits low by
      // exactly that much.
      const scrollPad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const offset = Math.round(rect.height / 2 - window.innerHeight / 2 + scrollPad);

      // a longer hop for section jumps: the same easing, just more distance to
      // cover, so it reads as one sweep instead of a jump cut
      lenis.scrollTo(target, { duration: 1.5, offset });
      window.history.pushState(null, "", hash);
    };

    document.addEventListener("click", onClick);

    return () => {
      document.removeEventListener("click", onClick);
      lenis.destroy();
    };
  }, [enabled]);
}

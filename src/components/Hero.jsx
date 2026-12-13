import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import BlurCycle from "./BlurCycle";

const phrases = ["MERN Stack.", "Perfection.", "Creativity."];
const NAME = "Tanish Khemchandani";

/**
 * Hero: the name is set in the Didot stack (Bodoni Moda is the free Didone
 * fallback on machines without Didot installed) — no canvas, no particles,
 * nothing behind it.
 *
 * Entrance: an editorial type reveal rather than a slide-in. Each word rises
 * out of its own clipping mask, so the letters appear to be pulled up from
 * behind the line of type; at the same time the headline's tracking opens wide
 * and squeezes back down to its resting setting, and a red bloom behind the
 * glyphs fades out as they land. The kicker, bio and CTA follow in the same
 * mask language.
 */
export default function Hero({ ready }) {
  const rootRef = useRef(null);
  const timelineRef = useRef(null);

  // Build the entrance on mount, paused at 0. Creating the `from` tweens applies
  // their start values immediately, and a layout effect runs before the browser
  // paints — which is what stops the hero flashing its finished state while the
  // splash is still up and then snapping back to the start of the animation.
  // The reveal itself only plays once, on `ready`.
  useLayoutEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } });
      timelineRef.current = tl;

      // the name arrives from below the fold: it starts a little past the
      // bottom edge of the hero, oversized, and settles up into place as it
      // shrinks back to its setting — a zoom that lands rather than a slide
      tl.from(
        ".hero-mask",
        {
          y: () => window.innerHeight * 0.55,
          scale: 1.22,
          opacity: 0,
          duration: 1.9,
          ease: "expo.out",
        },
        0,
      )
        // the setting itself: wide tracking squeezing back to the resting fit
        .from(
          '[data-hero="name"]',
          {
            letterSpacing: "0.055em",
            duration: 2.1,
            ease: "power3.out",
            // hand tracking back to the stylesheet: GSAP resolves em to px, and
            // an inline px value would stop the name tracking with the fluid
            // font-size once the window is resized
            clearProps: "letterSpacing",
          },
          0,
        )
        // a red bloom that burns off as the type lands
        .from(
          '[data-hero="name"]',
          {
            textShadow: "0 0 70px rgba(201,0,0,0.8), 0 0 24px rgba(201,0,0,0.45)",
            duration: 2.2,
            ease: "power2.out",
            clearProps: "textShadow",
          },
          0,
        )
        .from(".hero-kicker-mask > *", { yPercent: 112, duration: 1.55, ease: "expo.out" }, 0.65)
        .from(
          '[data-hero="bio"]',
          { opacity: 0, y: 18, filter: "blur(8px)", duration: 1.5, ease: "power2.out", clearProps: "filter" },
          0.95,
        )
        .from(
          '[data-hero="cta"]',
          { opacity: 0, y: 22, scale: 0.96, duration: 1.5, ease: "power3.out" },
          1.2,
        );
    }, rootRef);

    return () => {
      timelineRef.current = null;
      ctx.revert();
    };
  }, []);

  useLayoutEffect(() => {
    if (!ready) return;
    timelineRef.current?.play(0);
  }, [ready]);

  return (
    <header
      id="top"
      ref={rootRef}
      className="hero-block flex items-center relative overflow-hidden py-20 sm:py-24 lg:py-28 min-h-[calc(100svh-3.5rem)] sm:min-h-[calc(100svh-4rem)]"
    >
      <div className="w-full px-6 sm:px-10 md:px-16 lg:px-24 relative z-1 text-center">

        {/* Name */}
        <h1
          data-hero="name"
          aria-label={NAME}
          className="font-medium leading-[1.02] tracking-[-0.015em] mb-4"
          style={{ fontSize: "clamp(36px,6.6vw,96px)", fontFamily: "var(--font-name)" }}
        >
          <span className="hero-mask">
            <span className="hero-word" aria-hidden="true">
              Tanish
            </span>{" "}
            <span className="hero-word" aria-hidden="true">
              Khemchandani
            </span>
          </span>
        </h1>

        {/* "builds with" line */}
        <div className="hero-kicker-mask">
          <div
            data-hero="kicker"
            className="font-medium text-ink-dim leading-[1.05] tracking-tight mb-5"
            style={{ fontSize: "clamp(26px,5vw,62px)", fontFamily: "var(--font-heading)" }}
          >
            builds with{" "}
            <span
              className="text-accent font-bold"
              style={{ fontFamily: "var(--font-splash)", letterSpacing: "0.03em" }}
            >
              <BlurCycle phrases={phrases} interval={2600} />
            </span>
          </div>
        </div>

        {/* Bio paragraph */}
        <p data-hero="bio" className="text-ink-dim max-w-135 mx-auto text-lg">
          Full-stack developer in Vadodara. I build products end to end — React interfaces, Node and
          Express APIs, MongoDB data — and I care a little too much about the details. If something
          worth building is on your mind, do tell.
        </p>

        {/* CTA */}
        <div data-hero="cta" className="mt-12 flex justify-center">
          <a href="#contact" className="glitch-btn glitch-btn--sm font-mono" data-text="Get in touch">
            <span className="glitch-btn__top" aria-hidden="true">Get in touch</span>
            <span className="glitch-btn__bottom" aria-hidden="true">Get in touch</span>
            <span className="relative z-10">Get in touch</span>
          </a>
        </div>

      </div>
    </header>
  );
}

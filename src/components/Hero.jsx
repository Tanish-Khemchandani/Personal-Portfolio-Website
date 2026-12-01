import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import BlurCycle from "./BlurCycle";

const phrases = ["MERN Stack.", "Perfection.", "Creativity."];

/**
 * Hero: the name is plain, solid type in the Didot stack (Bodoni Moda is the
 * free Didone fallback on machines without Didot installed) — no canvas, no
 * particles, nothing behind it. Badge, kicker, bio and CTA enter on one GSAP
 * timeline once the splash clears.
 */
export default function Hero({ ready }) {
  const rootRef = useRef(null);

  useLayoutEffect(() => {
    if (!ready) return;

    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .from('[data-hero="badge"]', { opacity: 0, y: -10, filter: "blur(8px)", duration: 0.55 }, 0.1)
        .from('[data-hero="kicker"]', { opacity: 0, y: 26, filter: "blur(10px)", duration: 0.8 }, 0.5)
        .from('[data-hero="bio"]', { opacity: 0, y: 20, filter: "blur(8px)", duration: 0.7 }, 0.72)
        .from('[data-hero="cta"]', { opacity: 0, y: 16, filter: "blur(6px)", duration: 0.65 }, 0.88);
    }, rootRef);

    return () => ctx.revert();
  }, [ready]);

  return (
    <header
      id="top"
      ref={rootRef}
      className="flex items-center relative overflow-hidden py-20 sm:py-24 lg:py-28 min-h-[calc(100svh-3.5rem)] sm:min-h-[calc(100svh-4rem)]"
    >
      <div className="w-full px-6 sm:px-10 md:px-16 lg:px-24 relative z-1">

        {/* Status badge */}
        <div data-hero="badge" className="mb-7 flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2.5 rounded-full border border-line bg-bg-raised/30 px-4 py-2 font-mono text-[11px] sm:text-xs tracking-[0.14em] text-accent">
            <span
              className="w-1.5 h-1.5 rounded-full bg-accent eyebrow-dot shrink-0"
              style={{ boxShadow: "0 0 10px var(--color-accent)" }}
            />
            OPEN TO FULL-TIME OPPORTUNITIES
          </span>
        </div>

        {/* Name */}
        <h1
          className="font-bold leading-[1.02] tracking-[-0.02em] mb-4"
          style={{ fontSize: "clamp(36px,6.6vw,96px)", fontFamily: "var(--font-name)" }}
        >
          Tanish Khemchandani
        </h1>

        {/* "builds with" line */}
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

        {/* Bio paragraph */}
        <p data-hero="bio" className="text-ink-dim max-w-135 text-lg">
          Recent BCA graduate and Software Development Intern, currently working across MongoDB, Express,
          React and Node — turning academic foundations into real, working products.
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

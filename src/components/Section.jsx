import Reveal from "./Reveal";

export default function Section({ id, num, title, subtitle, center = false, children }) {
  return (
    <section
      id={id}
      className="section-block min-h-[100svh] flex items-center border-t border-line relative py-16 sm:py-20"
    >
      <div className="w-full px-6 sm:px-10 lg:px-16 relative z-1">
        <Reveal>
          <div
            className={`flex items-baseline gap-3 sm:gap-3.5 mb-8 sm:mb-10 ${center ? "justify-center" : ""}`}
          >
            <span className="font-mono text-accent text-base sm:text-lg">{num}</span>
            <span
              className="text-3xl sm:text-4xl font-semibold tracking-tight"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              {title}
            </span>
          </div>
          {subtitle && (
            <p
              className={`text-ink-dim text-base sm:text-lg -mt-6 sm:-mt-7 mb-7 sm:mb-9 ${
                center ? "max-w-2xl mx-auto text-center" : "max-w-155"
              }`}
            >
              {subtitle}
            </p>
          )}
        </Reveal>
        {children}
      </div>
    </section>
  );
}

import { contact } from "../data";
import ReactOrb from "./ReactOrb";
import BrandOrb from "./BrandOrb";
import WaveMesh from "./WaveMesh";
import tkLogo from "../assets/tk-logo.png";
import useIsDesktop from "../useIsDesktop";

const sections = [
  "about",
  "experience",
  "skills",
  "projects",
  "certifications",
  "education",
  "contact",
];

// The slab is the same colour in both themes, so the sea is too: pale dots with
// the accent on the crests. (WaveMesh re-initialises when this array's identity
// changes, so it stays module-level.)
const WAVE_COLORS = ["#150a0c", "#dcbebe", "#c90000"];

export default function Footer() {
  const year = new Date().getFullYear();
  // the sea is desktop only: a rolling dot field is exactly the kind of work a
  // phone should not be asked to do while the page scrolls
  const isDesktop = useIsDesktop();

  return (
    <footer className="relative z-1 glass-footer overflow-hidden">
      {/* The page ends in a rolling sea of dots. The canvas is transparent, so the
          frosted glass slab and the red fluid keep showing between the dots; the
          band is masked to fade in from above so it never collides with the links. */}
      {isDesktop && (
        <WaveMesh
          colors={WAVE_COLORS}
          crests
          transparent
          fit
          className="footer-wave pointer-events-none z-0"
        />
      )}
      <div className="relative z-1 w-full px-6 sm:px-10 lg:px-16 pt-30 pb-[calc(1.5rem+var(--footer-wave))] sm:pt-34">
        <div className="grid gap-12 md:grid-cols-[1.6fr_1fr_1.1fr]">
          {/* Brand + intro */}
          <div>
            <a href="#top" className="inline-flex items-center gap-3" aria-label="Back to top">
              <img src={tkLogo} alt="" className="h-9 w-auto" />
              <span
                className="text-accent text-xl sm:text-2xl font-bold leading-none"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                Tanish Khemchandani
              </span>
            </a>
            <p className="mt-5 text-ink-dim text-base leading-[1.75] max-w-100">
              MERN stack developer in Vadodara, building full-stack web apps from the
              database to the last border radius. Open to full-time roles — and to a good
              conversation.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href={contact.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-panel rounded-full pl-2.5 pr-4 py-1.5 text-accent hover:underline inline-flex items-center gap-2"
              >
                <BrandOrb mode="linkedin" size={26} />
                LinkedIn
              </a>
              <a
                href={contact.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-panel rounded-full pl-2.5 pr-4 py-1.5 text-accent hover:underline inline-flex items-center gap-2"
              >
                <BrandOrb mode="instagram" size={26} />
                Instagram
              </a>
            </div>
          </div>

          {/* Section links */}
          <nav aria-label="Footer">
            <h2 className="font-mono text-[11px] tracking-[0.22em] text-accent mb-5">EXPLORE</h2>
            <ul className="flex flex-col gap-2.5">
              {sections.map((s) => (
                <li key={s}>
                  <a
                    href={`#${s}`}
                    className="font-mono text-sm text-ink-dim capitalize transition-colors hover:text-accent"
                  >
                    {s}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact */}
          <div className="md:justify-self-start">
            <h2 className="font-mono text-[11px] tracking-[0.22em] text-accent mb-5">GET IN TOUCH</h2>
            <a
              href={`mailto:${contact.email}`}
              className="block font-mono text-sm text-ink-dim break-all transition-colors hover:text-accent"
            >
              {contact.email}
            </a>
            <p className="mt-2.5 font-mono text-sm text-ink-dim">Vadodara, India</p>
            <a
              href="#top"
              className="mt-6 inline-flex items-center gap-2 font-mono text-sm text-accent transition-transform hover:-translate-y-0.5"
            >
              Back to top <span aria-hidden="true">↑</span>
            </a>
          </div>
        </div>

        <div className="mt-14 pt-6 border-t border-line flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="font-mono text-[13px] text-ink-dim text-center sm:text-left">
            © {year} Tanish Khemchandani. All rights reserved.
          </p>
          <p className="font-mono text-[13px] text-ink-dim inline-flex items-center gap-2 flex-wrap justify-center">
            <span>Built with</span>
            <ReactOrb size={22} />
            <span>React</span>
            <span>and</span>
            <BrandOrb mode="tailwind" size={22} />
            <span>Tailwind CSS</span>
          </p>
        </div>
      </div>
    </footer>
  );
}

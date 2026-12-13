import { useState } from "react";
import { Menu, X } from "lucide-react";
import { useTheme } from "../ThemeContext";
import tkLogo from "../assets/tk-logo.png";
import useActiveSection from "../useActiveSection";
import AnimatedThemeToggler from "./AnimatedThemeToggler";

// contact is not listed: the "say hi" button already goes there
const links = ["about", "experience", "skills", "projects", "certifications", "education"];

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const active = useActiveSection(["top", ...links]);

  return (
    <nav className="sticky top-4 z-20 mx-3 sm:mx-4 lg:mx-6">
      <div className="glass-nav rounded-full">
        <div className="mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 grid grid-cols-[auto_1fr_auto] items-center gap-3 sm:gap-6">
          <a
            href="#top"
            className="flex items-center shrink-0 min-w-0"
            aria-label="Tanish Khemchandani — back to top"
          >
            <img src={tkLogo} alt="" className="h-9 sm:h-11 lg:h-12 w-auto shrink-0" />
          </a>

          <div
            className="nav-pill hidden lg:inline-grid"
            style={{
              "--pos": links.indexOf(active) >= 0 ? links.indexOf(active) : 0,
              "--count": links.length,
            }}
          >
            {links.map((l, i) => (
              <a
                key={l}
                href={`#${l}`}
                aria-current={active === l ? "page" : undefined}
                onMouseEnter={() => {
                  document.querySelector(".nav-pill")?.style.setProperty("--pos", i);
                }}
                onMouseLeave={() => {
                  const ai = links.indexOf(active);
                  document.querySelector(".nav-pill")?.style.setProperty("--pos", ai >= 0 ? ai : 0);
                }}
                className="capitalize whitespace-nowrap"
              >
                {l}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-2 sm:gap-4 justify-self-end shrink-0 relative">
            <AnimatedThemeToggler
              theme={theme}
              onThemeChange={() => toggleTheme()}
              variant="circle"
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              className="w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center rounded-full border border-line text-ink-dim hover:text-accent hover:border-accent-dim transition-colors shrink-0"
            />
            <a
              href="#contact"
              className="hex-btn font-mono hidden sm:inline-flex items-center justify-center mx-3"
              aria-label="Say hi — go to the contact section"
            >
              <span className="hex-btn__clip" aria-hidden="true">
                <span className="hex-btn__corner hex-btn__corner--lt" />
                <span className="hex-btn__corner hex-btn__corner--rb" />
                <span className="hex-btn__corner hex-btn__corner--rt" />
                <span className="hex-btn__corner hex-btn__corner--lb" />
              </span>
              <span className="hex-btn__arrow hex-btn__arrow--right" aria-hidden="true" />
              <span className="hex-btn__arrow hex-btn__arrow--left" aria-hidden="true" />
              <span className="hex-btn__label">say hi ↗</span>
            </a>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              className={`nav-hamburger-icon ${open ? "is-open" : ""} lg:hidden w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center rounded-full border border-line text-ink-dim hover:text-accent hover:border-accent-dim transition-colors shrink-0`}
            >
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>

          </div>
        </div>
      </div>

      {/* The menu sits outside .glass-nav on purpose. A backdrop-filter makes its
          element a backdrop root, so a frosted panel inside the frosted bar had
          nothing to sample and showed the page through sharp. Here the panel's
          blur samples the page itself. */}
      <ul className={`nav-stagger-panel lg:hidden ${open ? "is-open" : ""}`}>
        {links.map((l) => (
          <li key={l}>
            <a
              href={`#${l}`}
              onClick={() => setOpen(false)}
              className={active === l ? "is-active" : ""}
            >
              {l}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

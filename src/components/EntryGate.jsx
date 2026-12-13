import tkLogo from "../assets/tk-logo.png";

/**
 * Full-screen gate shown before anything else. The site (splash + main
 * content) only mounts once the visitor clicks this button.
 *
 * The background is drawn in CSS: a red bloom on black with a masked dot field.
 * It used to be a Vanta.NET scene pulled from a CDN, which meant three.js plus a
 * second script had to download before the first screen could paint — and the
 * scene threw on init and rendered nothing anyway.
 */
export default function EntryGate({ onEnter }) {
  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center bg-black overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 85% at 50% 112%, rgba(201,0,0,0.34) 0%, rgba(201,0,0,0.10) 38%, transparent 70%)," +
            "radial-gradient(90% 65% at 50% -12%, rgba(201,0,0,0.16) 0%, transparent 62%), #000",
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-45"
        style={{
          backgroundImage: "radial-gradient(rgba(255,255,255,0.32) 1px, transparent 1px)",
          backgroundSize: "34px 34px",
          WebkitMaskImage: "radial-gradient(62% 55% at 50% 50%, #000 0%, transparent 78%)",
          maskImage: "radial-gradient(62% 55% at 50% 50%, #000 0%, transparent 78%)",
        }}
      />
      <button
        type="button"
        onClick={onEnter}
        className="group isolate inline-flex cursor-pointer overflow-hidden transition-all duration-700 hover:scale-[1.03] hover:shadow-[0_0_64px_14px_rgba(201,0,0,0.5)] rounded-full relative shadow-[0_8px_40px_rgba(201,0,0,0.3)]"
        style={{
          "--spread": "90deg",
          "--shimmer-color": "rgba(201,0,0,0.85)",
          "--speed": "4s",
          "--cut": "1px",
          "--bg": "rgba(201,0,0,0.08)",
        }}
      >
        <div className="absolute inset-0">
          <div className="absolute inset-[-200%] w-[400%] h-[400%] [animation:gate-rotate-gradient_var(--speed)_linear_infinite]">
            <div className="absolute inset-0 [background:conic-gradient(from_calc(270deg-(var(--spread)*0.5)),transparent_0,var(--shimmer-color)_var(--spread),transparent_var(--spread))]" />
          </div>
        </div>
        <div className="absolute rounded-full [background:var(--bg)] [inset:var(--cut)]" />
        <div className="z-10 flex gap-3 text-base font-medium text-white pt-4 pr-6 pb-4 pl-5 relative items-center rounded-full">
          <div
            className="absolute [animation:gate-border-beam_var(--speed)_infinite_linear]"
            style={{
              content: "' '",
              display: "block",
              width: "200%",
              height: "200%",
              background:
                "linear-gradient(90deg, transparent, rgba(201,0,0,0.55), rgba(230,70,70,0.55), rgba(201,0,0,0.55), transparent)",
              top: "50%",
              left: "50%",
            }}
          />
          <div
            className="absolute rounded-full"
            style={{ inset: "1px", background: "rgba(10,4,4,0.85)" }}
          />
          <img
            src={tkLogo}
            alt=""
            className="z-10 w-9 h-9 p-1 object-contain relative rounded-full ring-2 ring-accent/40 bg-black/30"
          />
          <span className="whitespace-nowrap relative z-10 font-mono">Enter Site</span>
          <span className="inline-flex items-center justify-center z-10 bg-accent/15 w-7 h-7 rounded-full ml-1 relative">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-accent"
            >
              <path d="m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72" />
              <path d="m14 7 3 3" />
              <path d="M5 6v4" />
              <path d="M19 14v4" />
              <path d="M10 2v2" />
              <path d="M7 8H3" />
              <path d="M21 16h-4" />
              <path d="M11 3H9" />
            </svg>
          </span>
        </div>
      </button>
    </div>
  );
}

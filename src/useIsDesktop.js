import { useEffect, useState } from "react";

/**
 * True when the viewport is at least 1024px wide — the same breakpoint the
 * layout and the CSS length rules use.
 *
 * The animated WebGL field only mounts here. On a phone the noise shader is the
 * single most expensive thing on the page, and the tinted still field in its
 * place looks the same at that size.
 */
const QUERY = "(min-width: 1024px)";

export default function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window === "undefined" ? false : window.matchMedia(QUERY).matches
  );

  useEffect(() => {
    const mq = window.matchMedia(QUERY);
    const onChange = (e) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return isDesktop;
}

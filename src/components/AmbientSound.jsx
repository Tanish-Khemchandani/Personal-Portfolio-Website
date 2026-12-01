import { useEffect, useRef } from "react";

/**
 * Plays /ambience.wav as a seamlessly looping background track.
 * Receives an already-created AudioContext (created synchronously in the
 * "Enter Site" click handler) so the browser gesture gate is never an issue.
 * Fades in over 2s, fades out on unmount.
 */
export default function AmbientSound({ audioCtx }) {
  const sourceRef = useRef(null);
  const gainRef   = useRef(null);

  useEffect(() => {
    if (!audioCtx) return;
    let cancelled = false;

    async function start() {
      try {
        // Resume in case the context was suspended by the browser.
        if (audioCtx.state === "suspended") await audioCtx.resume();
        if (cancelled) return;

        const res     = await fetch("/ambience.wav");
        const buf     = await res.arrayBuffer();
        if (cancelled) return;

        const decoded = await audioCtx.decodeAudioData(buf);
        if (cancelled) return;

        const gain = audioCtx.createGain();
        gain.gain.setValueAtTime(0, audioCtx.currentTime);
        gain.gain.linearRampToValueAtTime(0.22, audioCtx.currentTime + 2);
        gain.connect(audioCtx.destination);
        gainRef.current = gain;

        const source = audioCtx.createBufferSource();
        source.buffer = decoded;
        source.loop   = true;
        source.connect(gain);
        source.start(0);
        sourceRef.current = source;
      } catch {
        // Audio blocked or unavailable — fail silently.
      }
    }

    start();

    return () => {
      cancelled = true;
      try {
        if (gainRef.current) {
          const g   = gainRef.current;
          const now = audioCtx.currentTime;
          g.gain.setValueAtTime(g.gain.value, now);
          g.gain.linearRampToValueAtTime(0, now + 0.3);
        }
        setTimeout(() => {
          try { sourceRef.current?.stop(); } catch { /* already stopped */ }
        }, 320);
      } catch { /* cleanup failed — ignore */ }
    };
  }, [audioCtx]);

  return null;
}

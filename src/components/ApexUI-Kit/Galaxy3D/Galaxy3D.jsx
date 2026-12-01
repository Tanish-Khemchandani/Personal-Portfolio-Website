import { useEffect, useRef } from "react";

/**
 * Galaxy3D — a spiral galaxy of stars, tilted into perspective, turning slowly
 * behind whatever you render inside it.
 *
 * Points are laid out along `arms` logarithmic arms: each star gets a radius, an
 * arm, an angular offset that widens outward, a per-star spin factor (so the core
 * turns faster than the rim) and a small vertical lift that gives the disc its
 * thickness once it's squashed by the tilt. Drawing is additive so overlapping
 * stars brighten instead of hiding each other, and the canvas stays transparent
 * so the page background shows through the empty space.
 */

const TAU = Math.PI * 2;

function hexToRgb(hex) {
  const value = String(hex || "#ffffff").replace("#", "").trim();
  const full =
    value.length === 3
      ? value
          .split("")
          .map((c) => c + c)
          .join("")
      : value.padEnd(6, "0").slice(0, 6);
  const int = parseInt(full, 16) || 0;
  return [(int >> 16) & 255, (int >> 8) & 255, int & 255];
}

export default function Galaxy3D({
  height = "100vh",
  arms = 4,
  speed = 1,
  colors = ["#fde68a", "#a78bfa", "#22d3ee"],
  starCount = 2400,
  className = "",
  style,
  children,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const palette = (colors && colors.length ? colors : ["#fde68a"]).map(hexToRgb);
    const paletteCss = palette.map((c) => `rgb(${c[0]}, ${c[1]}, ${c[2]})`);
    const armCount = Math.max(1, Math.round(arms));
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const colorAt = (t) => Math.min(palette.length - 1, t < 0.3 ? 0 : t < 0.68 ? 1 : 2);

    let w = 1;
    let h = 1;

    const stars = Array.from({ length: starCount }, (_, i) => {
      const t = Math.pow(Math.random(), 0.62); // 0 core → 1 rim
      const arm = i % armCount;
      const spread = (0.08 + 0.34 * (1 - t)) * (Math.random() - 0.5) * 2;
      return {
        r: t,
        a: (arm / armCount) * TAU + t * 3.1 + spread,
        spin: 0.3 + 0.95 / (0.35 + t * 2.2),
        size: 0.8 + Math.random() * 1.7,
        alpha: 0.3 + Math.random() * 0.7,
        lift: (Math.random() - 0.5) * (10 + 26 * (1 - t)),
        color: paletteCss[colorAt(t)],
        twinkle: 0.5 + Math.random() * 2.2,
      };
    });

    const field = Array.from({ length: 240 }, () => ({
      x: Math.random(),
      y: Math.random(),
      size: Math.random() < 0.85 ? 1 : 1.8,
      alpha: 0.1 + Math.random() * 0.32,
    }));

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    let raf = 0;
    let last = performance.now();
    let spin = 0;

    const draw = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!reduce) spin += dt * speed;

      const cx = w / 2;
      const cy = h * 0.5;
      const maxR = Math.min(w * 0.5, h * 0.68);
      const tilt = 0.4;

      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";

      // distant fixed field, for depth behind the disc
      for (const s of field) {
        ctx.globalAlpha = s.alpha;
        ctx.fillStyle = paletteCss[paletteCss.length - 1];
        ctx.fillRect(s.x * w, s.y * h, s.size, s.size);
      }

      // glowing core. Drawn inside a squashed transform so the falloff is an
      // ellipse too — clipping a circular gradient to an ellipse leaves a hard
      // rim where the gradient is still bright at the edge.
      ctx.globalAlpha = 1;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, tilt);
      const coreRadius = maxR * 0.42;
      const core = ctx.createRadialGradient(0, 0, 0, 0, 0, coreRadius);
      core.addColorStop(0, "rgba(255, 240, 240, 0.5)");
      core.addColorStop(0.16, `rgba(${palette[0][0]}, ${palette[0][1]}, ${palette[0][2]}, 0.26)`);
      core.addColorStop(0.5, `rgba(${palette[0][0]}, ${palette[0][1]}, ${palette[0][2]}, 0.06)`);
      core.addColorStop(1, `rgba(${palette[0][0]}, ${palette[0][1]}, ${palette[0][2]}, 0)`);
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(0, 0, coreRadius, 0, TAU);
      ctx.fill();
      ctx.restore();

      // stars
      for (const s of stars) {
        const angle = s.a + spin * s.spin;
        const radius = s.r * maxR;
        const x = cx + Math.cos(angle) * radius;
        const y = cy + Math.sin(angle) * radius * tilt + s.lift * (0.35 + s.r);
        const twinkle = reduce ? 1 : 0.75 + 0.25 * Math.sin(now * 0.0015 * s.twinkle + s.r * 12);
        ctx.globalAlpha = Math.min(1, s.alpha * twinkle * (0.35 + 0.65 * (1 - s.r * 0.6)));
        ctx.fillStyle = s.color;
        ctx.fillRect(x, y, s.size, s.size);
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";

      if (!reduce) raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [arms, speed, starCount, JSON.stringify(colors)]);

  return (
    <div
      className={`relative overflow-hidden ${className}`.trim()}
      style={{ height, ...style }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }}
      />
      {children ? <div className="relative z-10">{children}</div> : null}
    </div>
  );
}

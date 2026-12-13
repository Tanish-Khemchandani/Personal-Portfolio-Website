import { useEffect, useRef } from "react";

/**
 * FluidFieldBackground — fixed, full-viewport WebGL field.
 *
 * A single full-screen quad runs a 2D simplex-noise fragment shader: two noise
 * layers drift against each other, and the interference between them is pushed
 * through a beam mask so soft bands of light slide across the page. The palette
 * is the site's own: near-black ground with #c90000 crimson light (and a pale
 * red haze on the light theme).
 *
 * It rests calm — the very first thing a visitor sees is a nearly plain dark
 * field — and the scroll wheel winds it up: every scroll impulse feeds an
 * energy value that both speeds the noise and lifts its amplitude, then decays
 * back to rest. Written against plain WebGL so the page keeps no three.js
 * dependency.
 */

const VERTEX_SRC = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAGMENT_SRC = `
precision highp float;

uniform float u_time;
uniform float u_energy;
uniform float u_light;
uniform vec2 u_resolution;

vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i  = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(i);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x  = a0.x  * x0.x  + h.x  * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

void main() {
  // centred, isotropic coordinates so the bands keep the same size whatever the
  // viewport shape instead of stretching with it
  vec2 p = (gl_FragCoord.xy - 0.5 * u_resolution) / min(u_resolution.x, u_resolution.y);

  // slower drift at rest, quicker once the page is being scrolled
  float t = u_time;

  // two noise fields drifting in opposite directions
  vec2 st = p * 1.15;
  st += vec2(snoise(st + t * 0.05), snoise(st - t * 0.05)) * mix(0.18, 0.34, u_energy);

  // bands of light where the fields interfere
  float n = snoise(vec2(st.x + st.y * 1.5 - t * 0.15, t * 0.02));
  float beam = smoothstep(0.24, 0.82, n);
  // a narrower ramp for the white theme: on paper a soft gradient washes out
  // into "blur", so the bands keep a defined edge there
  float crisp = smoothstep(0.47, 0.68, n);

  // which end of the gradient a pixel sits on
  float mixv = snoise(p * 1.6 + t * 0.1) * 0.5 + 0.5;

  // ---- dark palette -------------------------------------------------------
  // near-black ground lit from within, deep crimson running up to the site's
  // own accent #c90000 (0.788, 0, 0)
  vec3 darkBase = vec3(0.006, 0.005, 0.010);
  vec3 darkGlow = mix(vec3(0.26, 0.010, 0.014), vec3(0.788, 0.000, 0.000), mixv);
  float darkAmp = mix(0.30, 0.95, u_energy);
  vec3 darkColor = darkBase + darkGlow * beam * darkAmp;

  // ---- light palette ------------------------------------------------------
  // white paper. Adding light to white does nothing, so this theme subtracts a
  // warm rose-grey instead: the bands read as soft stained shadows drifting
  // across the page rather than a glow, which is what a white glass theme needs.
  vec3 lightBase = vec3(0.984, 0.976, 0.971);
  // subtracting far more green and blue than red is what makes the bands read
  // as red on paper rather than as a grey shadow; the red channel is barely
  // touched, so the deepest band still holds its hue instead of going brown
  vec3 lightShade = mix(vec3(0.060, 0.420, 0.395), vec3(0.075, 0.620, 0.560), mixv);
  float lightAmp = mix(0.95, 1.50, u_energy);
  // crisp rather than beam: a defined edge and real colour, so the bands read
  // as painted on the page instead of as a blurred wash
  vec3 lightColor = lightBase - lightShade * crisp * lightAmp;

  gl_FragColor = vec4(mix(darkColor, lightColor, u_light), 1.0);
}
`;

function compile(gl, type, src) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export default function FluidFieldBackground({ style }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      powerPreference: "high-performance",
    });
    if (!gl) return;

    const vs = compile(gl, gl.VERTEX_SHADER, VERTEX_SRC);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SRC);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    // one full-screen quad
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, "a_pos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(program, "u_time");
    const uEnergy = gl.getUniformLocation(program, "u_energy");
    const uLight = gl.getUniformLocation(program, "u_light");
    const uResolution = gl.getUniformLocation(program, "u_resolution");

    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const readTheme = () => (document.documentElement.classList.contains("dark") ? 0 : 1);
    let lightTarget = readTheme();
    let light = lightTarget;

    // the layer is fixed to the viewport, so the viewport is the size to trust
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      // five noise octaves per pixel is expensive: cap the buffer at ~2.6MP so
      // large / high-DPI screens stay smooth
      // phones get a smaller buffer: their GPUs are weaker and the field is soft
      // enough that the resolution difference is invisible
      const MAX_PIXELS = window.innerWidth < 768 ? 850000 : 1400000;
      const scale = Math.min(1, Math.sqrt(MAX_PIXELS / (window.innerWidth * window.innerHeight * dpr * dpr)));
      const w = Math.max(1, Math.round(window.innerWidth * dpr * scale));
      const h = Math.max(1, Math.round(window.innerHeight * dpr * scale));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uResolution, w, h);
    };
    resize();
    window.addEventListener("resize", resize);

    // the theme toggle rewrites <html class="dark">
    const themeObserver = new MutationObserver(() => {
      lightTarget = readTheme();
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    // scroll energy: each wheel impulse winds the field up, then it unwinds
    let energy = 0;
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const delta = Math.abs(y - lastY);
      lastY = y;
      energy = Math.min(1, energy + Math.min(0.55, delta / 260));
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    let raf = 0;
    let time = 0;
    let last = performance.now();
    let acc = 0;
    // the field drifts slowly enough that 30fps is visually identical and halves
    // the GPU cost of a full-screen noise shader
    const FRAME_STEP = 1 / 30;

    const frame = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      acc += dt;
      energy *= Math.pow(0.45, dt); // settles back to rest over about a second
      time += dt * (0.35 + 1.5 * energy);
      light += (lightTarget - light) * Math.min(1, dt * 6);

      if (acc >= FRAME_STEP) {
        acc = 0;
        gl.uniform1f(uTime, time);
        gl.uniform1f(uEnergy, energy);
        gl.uniform1f(uLight, light);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }

      raf = requestAnimationFrame(frame);
    };

    if (reduceMotion) {
      gl.uniform1f(uTime, 0);
      gl.uniform1f(uEnergy, 0);
      gl.uniform1f(uLight, light);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    } else {
      raf = requestAnimationFrame(frame);
    }

    // don't burn GPU time on a hidden tab
    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else if (!raf && !reduceMotion) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", resize);
      themeObserver.disconnect();
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        width: "100vw",
        height: "100vh",
        zIndex: 0,
        overflow: "hidden",
        pointerEvents: "none",
        ...style,
      }}
    >
      <canvas ref={canvasRef} style={{ display: "block", width: "100%", height: "100%" }} />
    </div>
  );
}

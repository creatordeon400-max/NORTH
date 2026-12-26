/**
 * NORTH motion runtime — adapted from the supplied d3motion-pro kit
 * (`scripts/d3motion-core.js`) into typed, tree-shakeable TypeScript.
 *
 * Zero dependencies. Pure math helpers can drive deterministic SVG/Canvas
 * scenes through `window.d3Motion.renderAt(t, canvas)`; `createSpring` drives
 * pointer-tracking micro-interactions with a sub-stepped semi-implicit Euler
 * spring solver.
 */

export const clamp = (x: number, a = 0, b = 1): number => Math.min(b, Math.max(a, x));
export const mix = (a: number, b: number, p: number): number => a + (b - a) * p;
export const seg = (t: number, a: number, b: number): number => clamp((t - a) / (b - a));
export const md = (k: number, n: number): number => ((k % n) + n) % n;

// ---------------------------------------------------------------------------
// 1. Deterministic easing (pure functions of p in [0, 1])
// ---------------------------------------------------------------------------

const sprRaw = (p: number): number =>
  1 - Math.exp(-6.5 * p) * (Math.cos(9.86 * p) + (6.5 / 9.86) * Math.sin(9.86 * p));

/** From-rest damped spring (~12% overshoot, normalized so spring(1) === 1). */
export const spring = (p: number): number => (p <= 0 ? 0 : p >= 1 ? 1 : sprRaw(p) / sprRaw(1));

const softRaw = (q: number): number => 1 - Math.exp(-7 * q) * (1 + 7 * q);

/** Critically damped easing with zero overshoot — crossfades and layout shifts. */
export const soft = (p: number): number => {
  if (p <= 0) return 0;
  if (p >= 1) return 1;
  return softRaw(p) / softRaw(1);
};

/** Ease-out expo — small opacity reveals only, never large color fills. */
export const expo = (p: number): number => {
  if (p <= 0) return 0;
  if (p >= 1) return 1;
  return (1 - Math.pow(2, -10 * p)) / (1 - Math.pow(2, -10));
};

/** Quintic in-out — long travel and camera pans. */
export const io = (p: number): number => {
  const k = clamp(p);
  return k < 0.5 ? 16 * k ** 5 : 1 - Math.pow(-2 * k + 2, 5) / 2;
};

// ---------------------------------------------------------------------------
// 2. Interactive spring solver
// ---------------------------------------------------------------------------

export type SpringConfig = { stiffness: number; damping: number };

export type SpringPreset =
  | "follow"
  | "settle"
  | "soft"
  | "lead"
  | "trail"
  | "pop"
  | "fade";

export const SPRING_PRESETS: Record<SpringPreset, SpringConfig> = {
  follow: { stiffness: 900, damping: 50 },
  settle: { stiffness: 280, damping: 22 },
  soft: { stiffness: 260, damping: 24 },
  lead: { stiffness: 620, damping: 36 },
  trail: { stiffness: 190, damping: 19 },
  pop: { stiffness: 520, damping: 16 },
  fade: { stiffness: 420, damping: 32 },
};

export type SpringInstance = {
  readonly value: number;
  readonly velocity: number;
  setTarget(next: number, overridePreset?: SpringPreset | SpringConfig): void;
  snap(next: number): void;
  step(dt?: number): number;
  isSettled(eps?: number): boolean;
};

function resolveConfig(preset: SpringPreset | SpringConfig): SpringConfig {
  return typeof preset === "string" ? SPRING_PRESETS[preset] : preset;
}

export function createSpring(
  initial = 0,
  preset: SpringPreset | SpringConfig = "settle",
): SpringInstance {
  const config = { ...resolveConfig(preset) };
  let x = initial;
  let v = 0;
  let target = initial;

  return {
    get value() {
      return x;
    },
    get velocity() {
      return v;
    },
    setTarget(next, overridePreset) {
      target = next;
      if (overridePreset) {
        const nextConfig = resolveConfig(overridePreset);
        config.stiffness = nextConfig.stiffness;
        config.damping = nextConfig.damping;
      }
    },
    snap(next) {
      x = next;
      target = next;
      v = 0;
    },
    step(dt = 1 / 60) {
      const steps = Math.max(1, Math.ceil(dt / (1 / 120)));
      const h = dt / steps;
      for (let i = 0; i < steps; i++) {
        const force = -config.stiffness * (x - target) - config.damping * v;
        v += force * h;
        x += v * h;
      }
      return x;
    },
    isSettled(eps = 0.001) {
      return Math.abs(x - target) < eps && Math.abs(v) < eps;
    },
  };
}

// ---------------------------------------------------------------------------
// 3. Timeline helpers (deterministic scenes)
// ---------------------------------------------------------------------------

export function st(t: number, period: number, offset = 0): { k: number; l: number; pre: number } {
  const x = t - offset;
  if (x < 0) return { k: 0, l: 0, pre: 1 };
  const k = Math.floor(x / period);
  return { k, l: x - k * period, pre: 0 };
}

export function st2(t: number, period: number, offset = 0): { k: number; l: number } {
  const x = t - offset;
  if (x < 0) return { k: 0, l: 99 };
  const k = Math.floor(x / period) + 1;
  return { k, l: x - (k - 1) * period };
}

export function tw(
  t: number,
  period: number,
  offset: number,
  vals: number[],
  dur: number,
  ease: (p: number) => number = spring,
): number {
  const { k, l } = st2(t, period, offset);
  const a = vals[md(k - 1, vals.length)];
  const b = vals[md(k, vals.length)];
  return mix(a, b, ease(clamp(l / dur)));
}

export function kf(
  t: number,
  keys: ReadonlyArray<readonly [number, number]>,
  ease: (p: number) => number = soft,
): number {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const [t0, v0] = keys[i - 1];
      const [t1, v1] = keys[i];
      return mix(v0, v1, ease(seg(t, t0, t1)));
    }
  }
  return keys[keys.length - 1][1];
}

/**
 * Per-digit odometer markup (requires `.rc` display:inline-block, overflow:hidden,
 * height/line-height 1.2em). Kept for parity with scenes built from the kit.
 */
export function rollDigits(
  fromStr: string,
  toStr: string,
  l: number,
  dur = 0.65,
  stagger = 0.04,
): string {
  const n = Math.max(fromStr.length, toStr.length);
  const from = fromStr.padStart(n, " ");
  const to = toStr.padStart(n, " ");
  let html = "";
  for (let i = 0; i < n; i++) {
    const a = from[i];
    const b = to[i];
    const p = spring(clamp((l - i * stagger) / dur));
    if (/\d/.test(a) && /\d/.test(b)) {
      const y = mix(Number(a), Number(b), p);
      const digits = Array.from({ length: 10 }, (_, d) => `<b style="display:block;height:1.2em">${d}</b>`).join("");
      html += `<span class="rc"><span style="display:block;transform:translateY(${-y * 1.2}em)">${digits}</span></span>`;
    } else if (a === b) {
      html += a === " " ? "" : `<span class="rc">${a}</span>`;
    } else {
      const pe = soft(clamp((l - i * stagger) / (dur * 0.65)));
      html += `<span class="rc" style="opacity:${pe}">${b === " " ? "&nbsp;" : b}</span>`;
    }
  }
  return `<span class="rl" style="display:inline-flex;font-variant-numeric:tabular-nums">${html}</span>`;
}

// ---------------------------------------------------------------------------
// 4. D3 Motion export hook
// ---------------------------------------------------------------------------

export type D3MotionRenderAt = (t: number, canvas: HTMLCanvasElement | null) => boolean | void;

export type D3MotionHook = {
  duration: number;
  fps: number;
  width: number;
  height: number;
  renderAt: D3MotionRenderAt;
};

declare global {
  interface Window {
    d3Motion?: D3MotionHook;
    __D3_EXPORTING__?: boolean;
  }
}

export function registerD3Motion({
  duration = 6,
  fps = 60,
  width = 1920,
  height = 1080,
  renderAt,
  autoPlay = true,
}: {
  duration?: number;
  fps?: number;
  width?: number;
  height?: number;
  renderAt: D3MotionRenderAt;
  autoPlay?: boolean;
}): void {
  if (typeof window === "undefined") return;
  window.d3Motion = { duration, fps, width, height, renderAt };

  if (autoPlay) {
    const start = performance.now();
    const tick = (now: number) => {
      if (window.__D3_EXPORTING__) return;
      const t = ((now - start) / 1000) % duration;
      renderAt(t, null);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}

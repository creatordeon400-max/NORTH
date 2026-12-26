"use client";

import { useCallback, useEffect, useId, useRef } from "react";
import { clamp, mix, registerD3Motion, soft, spring } from "@/lib/motion/d3motion-core";

const DURATION_SECONDS = 2.1;

type NorthMotionMarkProps = {
  className?: string;
};

/**
 * The NORTH emblem as a deterministic brand-reel sting: the ascending N draws
 * in behind a clip edge, the red wedge travels into its notch on a `spring`
 * curve, and the tile settles with a single damped rotation. Click to replay.
 *
 * `window.d3Motion` is registered with a pure `renderAt(t)` hook for
 * deterministic 60 FPS export, adapted from the supplied brand-reel-studio
 * and d3motion-pro kits. Reduced-motion users see the settled mark.
 */
export function NorthMotionMark({ className }: NorthMotionMarkProps) {
  const rawId = useId();
  const clipId = `north-mark-reveal-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;

  const tileRef = useRef<SVGGElement>(null);
  const wedgeRef = useRef<SVGGElement>(null);
  const revealRef = useRef<SVGRectElement>(null);
  const rafRef = useRef(0);

  const paint = useCallback((t: number) => {
    const tile = tileRef.current;
    const wedge = wedgeRef.current;
    const reveal = revealRef.current;
    if (!tile || !wedge || !reveal) return;

    const enter = spring(clamp(t / 0.85));
    const rotation = mix(-7, 0, soft(clamp(t / 0.8)));
    const tileScale = mix(0.84, 1, enter);
    tile.setAttribute(
      "transform",
      `translate(32 32) rotate(${rotation.toFixed(3)}) scale(${tileScale.toFixed(4)}) translate(-32 -32)`,
    );
    tile.setAttribute("opacity", soft(clamp(t / 0.42)).toFixed(4));

    const draw = spring(clamp((t - 0.1) / 0.95));
    reveal.setAttribute("width", mix(0, 36, draw).toFixed(3));

    const wedgePop = spring(clamp((t - 0.42) / 0.88));
    const wedgeScale = mix(0.25, 1, wedgePop);
    const wedgeX = mix(6, 0, wedgePop);
    const wedgeY = mix(-6, 0, wedgePop);
    wedge.setAttribute(
      "transform",
      `translate(${wedgeX.toFixed(3)} ${wedgeY.toFixed(3)}) translate(45 18) scale(${wedgeScale.toFixed(4)}) translate(-45 -18)`,
    );
  }, []);

  useEffect(() => {
    registerD3Motion({
      duration: DURATION_SECONDS,
      fps: 60,
      width: 64,
      height: 64,
      renderAt: (t) => {
        const bounded = Math.min(DURATION_SECONDS, Math.max(0, t));
        paint(bounded);
        return false;
      },
      autoPlay: false,
    });

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      paint(DURATION_SECONDS);
      return () => cancelAnimationFrame(rafRef.current);
    }

    const startedAt = performance.now();
    const tick = (now: number) => {
      if (window.__D3_EXPORTING__) return;
      const t = Math.min(DURATION_SECONDS, (now - startedAt) / 1000);
      paint(t);
      if (t < DURATION_SECONDS) {
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    paint(0);
    rafRef.current = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(rafRef.current);
  }, [paint]);

  function handleReplay() {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      paint(DURATION_SECONDS);
      return;
    }
    cancelAnimationFrame(rafRef.current);
    paint(0);
    const startedAt = performance.now();
    const tick = (now: number) => {
      if (window.__D3_EXPORTING__) return;
      const t = Math.min(DURATION_SECONDS, (now - startedAt) / 1000);
      paint(t);
      if (t < DURATION_SECONDS) {
        rafRef.current = requestAnimationFrame(tick);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  }

  return (
    <button
      type="button"
      onClick={handleReplay}
      title="Replay NORTH mark animation"
      aria-label="Replay NORTH mark animation"
      className={[
        "np-mark-motion group inline-flex h-14 w-14 items-center justify-center rounded-[18px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c81e2a] focus-visible:ring-offset-2",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <svg
        viewBox="0 0 64 64"
        className="h-full w-full transition-transform duration-300 ease-out group-hover:scale-[1.04] group-active:scale-[0.97]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId}>
            <rect ref={revealRef} x="15" y="20" width="36" height="29" />
          </clipPath>
        </defs>
        <g ref={tileRef}>
          <rect width="64" height="64" rx="18" fill="#c81e2a" />
          <g clipPath={`url(#${clipId})`}>
            <path
              d="M15 47V22h8.6l13.2 17.6V22h7.6v25h-8.4L22.6 29.4V47H15Z"
              fill="#ffffff"
            />
            <path
              d="M25.5 47C31.5 39.2 38.2 32.8 46.8 27.6C39.2 34.4 33.4 40.4 29.2 47H25.5Z"
              fill="#c81e2a"
            />
            <path
              d="M24.2 47C30.8 38.5 38.5 31.6 49 26.2C41.2 32.6 35.1 39.2 30.8 47H24.2Z"
              fill="#ffffff"
            />
          </g>
          <g ref={wedgeRef}>
            <path
              d="M45 10L47.1 15.9L53 18L47.1 20.1L45 26L42.9 20.1L37 18L42.9 15.9L45 10Z"
              fill="#ffffff"
            />
          </g>
        </g>
      </svg>
    </button>
  );
}

"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Link from "next/link";
import { createSpring } from "@/lib/motion/d3motion-core";

type MagneticLinkProps = {
  href: string;
  className?: string;
  children: ReactNode;
  strength?: number;
  title?: string;
  "aria-label"?: string;
};

/**
 * Pointer-tracking CTA adapted from the d3motion-pro magnetic button recipe:
 * the control follows the cursor on a `follow` spring (900, 50) and settles
 * back on `settle` (280, 22). Touch, coarse pointers and reduced-motion users
 * get the plain gallery link.
 */
export function MagneticLink({
  href,
  className,
  children,
  strength = 7,
  title,
  "aria-label": ariaLabel,
}: MagneticLinkProps) {
  const rootRef = useRef<HTMLAnchorElement>(null);
  const innerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = rootRef.current;
    const inner = innerRef.current;
    if (!el || !inner) return;

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!finePointer.matches || reducedMotion.matches) return;

    const springX = createSpring(0, "follow");
    const springY = createSpring(0, "follow");
    let raf = 0;
    let active = false;
    let last = 0;

    const render = () => {
      const x = springX.value;
      const y = springY.value;
      el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      inner.style.transform = `translate3d(${(x * 0.32).toFixed(2)}px, ${(y * 0.32).toFixed(2)}px, 0)`;
    };

    const step = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.001, (now - last) / 1000));
      last = now;
      springX.step(dt);
      springY.step(dt);
      render();
      if (active || !springX.isSettled(0.02) || !springY.isSettled(0.02)) {
        raf = requestAnimationFrame(step);
      } else {
        raf = 0;
        el.style.transform = "";
        inner.style.transform = "";
      }
    };

    const startLoop = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(step);
    };

    const handleMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const rect = el.getBoundingClientRect();
      const dx = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      const dy = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
      active = true;
      springX.setTarget(Math.max(-1, Math.min(1, dx)) * strength, "follow");
      springY.setTarget(Math.max(-1, Math.min(1, dy)) * strength, "follow");
      startLoop();
    };

    const handleLeave = () => {
      active = false;
      springX.setTarget(0, "settle");
      springY.setTarget(0, "settle");
      startLoop();
    };

    const handleMotionPreference = () => {
      if (!reducedMotion.matches) return;
      active = false;
      cancelAnimationFrame(raf);
      raf = 0;
      springX.snap(0);
      springY.snap(0);
      el.style.transform = "";
      inner.style.transform = "";
    };

    el.addEventListener("pointermove", handleMove);
    el.addEventListener("pointerleave", handleLeave);
    el.addEventListener("pointercancel", handleLeave);
    reducedMotion.addEventListener("change", handleMotionPreference);

    return () => {
      cancelAnimationFrame(raf);
      el.style.transform = "";
      inner.style.transform = "";
      el.removeEventListener("pointermove", handleMove);
      el.removeEventListener("pointerleave", handleLeave);
      el.removeEventListener("pointercancel", handleLeave);
      reducedMotion.removeEventListener("change", handleMotionPreference);
    };
  }, [strength]);

  return (
    <Link
      ref={rootRef}
      href={href}
      title={title}
      aria-label={ariaLabel}
      className={className ? `np-magnetic ${className}` : "np-magnetic"}
    >
      <span ref={innerRef} className="np-magnetic-inner inline-flex items-center justify-center gap-2">
        {children}
      </span>
    </Link>
  );
}
